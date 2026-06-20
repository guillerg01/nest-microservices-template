import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * DTO = Data Transfer Object. Define la FORMA de los datos que entran/salen.
 * Los decoradores de `class-validator` validan automáticamente en el gateway.
 * Los de `@nestjs/swagger` documentan en /docs.
 */
export class RegisterDto {
  @ApiProperty({ example: 'ada@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: 'secret123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}

export class LoginDto {
  @ApiProperty({ example: 'ada@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'secret123' })
  @IsString()
  password!: string;
}

/** Lo que viaja DENTRO del JWT y lo que el gateway adjunta a cada request. */
export interface UserPayload {
  sub: string; // id del usuario
  email: string;
  name: string;
}

/** Respuesta al hacer login/register. */
export interface AuthResponse {
  accessToken: string;
  user: UserPayload;
}
