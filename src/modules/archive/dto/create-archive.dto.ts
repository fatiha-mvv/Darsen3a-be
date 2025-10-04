export class CreateArchiveDto {
  number_archive?: string;
  prenom_archive: string;
  nom_archive: string;
  email_archive: string;
  date_meeting_archive?: string; // format YYYY-MM-DD
  cause_refus?: string;
}
