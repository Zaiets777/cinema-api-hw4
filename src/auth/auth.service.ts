import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {
  TokenPairResponseDto,
  UserProfileResponseDto,
} from './dto/auth-response.dto';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<User> {
    const email = registerDto.email.trim().toLowerCase();

    const exists = await this.usersRepository.existsBy({ email });
    if (exists) {
      throw new ConflictException(
        `Користувач з поштою "${email}" вже існує`,
      );
    }

    const passwordHash = await bcrypt.hash(registerDto.password, BCRYPT_ROUNDS);

    const user = this.usersRepository.create({
      email,
      passwordHash,
      role: UserRole.USER,
    });

    return this.usersRepository.save(user);
  }

  async login(loginDto: LoginDto): Promise<TokenPairResponseDto> {
    const email = loginDto.email.trim().toLowerCase();
    const user = await this.usersRepository.findOneBy({ email });

    if (!user) {
      throw new UnauthorizedException('Невірна пошта або пароль');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Невірна пошта або пароль');
    }

    return this.issueTokenPair(user);
  }

  async refresh(rawRefreshToken: string): Promise<TokenPairResponseDto> {
    const tokenHash = this.hashToken(rawRefreshToken);

    // Атомарне споживання токена одним запитом DELETE ... RETURNING
    const deleteResult = await this.refreshTokensRepository
      .createQueryBuilder()
      .delete()
      .from(RefreshToken)
      .where('token_hash = :tokenHash', { tokenHash })
      .andWhere('expires_at > NOW()')
      .returning(['id', 'user_id'])
      .execute();

    const deletedRows = deleteResult.raw as Array<{
      id: string;
      user_id: string;
    }>;

    if (!deletedRows || deletedRows.length === 0) {
      throw new UnauthorizedException(
        'Refresh-токен недійсний, прострочений або вже використаний',
      );
    }

    const userId = deletedRows[0].user_id;
    const user = await this.usersRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException('Користувача не знайдено');
    }

    return this.issueTokenPair(user);
  }

  async logout(userId: string, rawRefreshToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawRefreshToken);

    const result = await this.refreshTokensRepository.delete({
      userId,
      tokenHash,
    });

    if (!result.affected || result.affected === 0) {
      throw new NotFoundException(
        'Refresh-токен не знайдено або він не належить поточному користувачу',
      );
    }
  }

  async getMe(userId: string): Promise<UserProfileResponseDto> {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException('Користувача не знайдено');
    }

    const profile = new UserProfileResponseDto();
    profile.id = user.id;
    profile.email = user.email;
    profile.role = user.role;
    return profile;
  }

  private async issueTokenPair(user: User): Promise<TokenPairResponseDto> {
    const accessTtlMinutes = this.configService.get<number>(
      'JWT_ACCESS_TTL_MINUTES',
      15,
    );
    const refreshTtlDays = this.configService.get<number>(
      'REFRESH_TOKEN_TTL_DAYS',
      7,
    );

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, role: user.role },
      {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: accessTtlMinutes * 60,
      },
    );

    const refreshToken = randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date(
      Date.now() + refreshTtlDays * 24 * 60 * 60 * 1000,
    );

    const entity = this.refreshTokensRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });
    await this.refreshTokensRepository.save(entity);

    const response = new TokenPairResponseDto();
    response.accessToken = accessToken;
    response.refreshToken = refreshToken;
    return response;
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}