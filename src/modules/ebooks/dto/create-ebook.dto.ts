export class CreateEbookDto {
  id_formateur: string;
  id_specialite: string;
  titre_ebook: string;
  description_ebook: string;
  langue_ebook: string;
  date_publication_ebook?: string;
  nombre_page_ebook: string;
  format_ebook: string;
  taille_ebook?: string;
}