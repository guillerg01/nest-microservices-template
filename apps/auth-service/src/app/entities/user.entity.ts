import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Entidad User. Vive SOLO en auth_db. Ningún otro servicio la conoce.
 * Si projects/tasks necesitan datos del usuario, los reciben en el JWT o
 * los piden por mensaje a auth-service. Nunca leen esta tabla directo.
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  name!: string;

  /** Guardamos el HASH de bcrypt, jamás la contraseña en texto plano. */
  @Column()
  passwordHash!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
