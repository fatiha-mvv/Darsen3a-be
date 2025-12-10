import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Atelier } from './atelier.entity';

@Entity('specialite')
export class Specialite {
  @PrimaryGeneratedColumn()
  id_specialite: number;

  @Column()
  intitule_specialite: string;

  @OneToMany(() => Atelier, (atelier) => atelier.specialite)
  ateliers: Atelier[];
}