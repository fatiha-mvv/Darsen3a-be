import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Atelier } from './atelier.entity';

@Entity('formateur') // ou le nom exact de votre table
export class Formateur {
  @PrimaryGeneratedColumn()
  id_formateur: number;

  @Column()
  nom_formateur: string;
  @Column()
  prenom_formateur: string; 

  @Column({ nullable: true })
  email: string;

  @OneToMany(() => Atelier, (atelier) => atelier.formateur)
  ateliers: Atelier[];
}
