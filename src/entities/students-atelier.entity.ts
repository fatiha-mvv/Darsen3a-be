import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Atelier } from './atelier.entity';

@Entity('students_ateliers')
export class StudentsAtelier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  atelierId: number;

  @Column()
  studentId: number;

  @ManyToOne(() => Atelier, (atelier) => atelier.studentsAteliers)
  @JoinColumn({ name: 'id_atelier' })
  atelier: Atelier;
}