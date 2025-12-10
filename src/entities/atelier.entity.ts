import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Formateur } from './formateur.entity';
import { Specialite } from './specialite.entity';
// Make sure the file exists at the specified path, or update the path if needed
import { StudentsAtelier } from './students-atelier.entity';

@Entity('atelier')
export class Atelier {
  @PrimaryGeneratedColumn()
  id_atelier: number;

  @Column()
  titre_atelier: string;

  @Column()
  niveau_atelier: string;

  @Column('decimal', { precision: 10, scale: 2 })
  prix_atelier: number;

  @Column({ nullable: true })
  imageUrl: string;

  // Relations
  @Column()
  formateurId: number;

  @ManyToOne(() => Formateur, (formateur) => formateur.ateliers, { eager: true })
  @JoinColumn({ name: 'id_formateur' })
  formateur: Formateur;

  @Column()
  specialiteId: number;

  @ManyToOne(() => Specialite, (specialite: Specialite) => specialite.ateliers, { eager: true })
  @JoinColumn({ name: 'id_specialite' })
  specialite: Specialite;

  @OneToMany(() => StudentsAtelier, (sa: StudentsAtelier) => sa.atelier)
  studentsAteliers: StudentsAtelier[];
}