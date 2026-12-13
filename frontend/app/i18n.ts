import type { Language } from "@chatacadien/ui";

export interface PatrimoineStrings {
  title: string;
  intro: string;
  placeholder: string;
  close: string;
  browseExamples: string;
  filterExamples: string;
  allTopics: string;
  noExamplesMatch: string;
  footerAttribution: string;
  thinking: string;
  retrieval: string;
  writing: string;
  retry: string;
  revise: string;
  responseEmpty: string;
  responseFailed: string;
  interrupted: string;
  emptyGallery: string;
  enlarge: string;
  openOriginal: string;
  photoSingular: string;
  photoPlural: string;
  referencePrefix: string;
}

export const STRINGS: Record<Language, PatrimoineStrings> = {
  fr: {
    title: "Images patrimoniales",
    intro:
      "Explorez les photographies historiques acadiennes du Centre d’études acadiennes Anselme-Chiasson (CEAAC). Décrivez un sujet, un lieu ou une période.",
    placeholder: "Ex. Le port de Caraquet en 1950…",
    close: "Fermer",
    browseExamples: "Parcourir les exemples",
    filterExamples: "Filtrer les exemples (ex. port)…",
    allTopics: "Tous",
    noExamplesMatch: "Aucun exemple ne correspond à ce filtre.",
    footerAttribution:
      "© 2025 Rayen Ghali et Sid Ahmed Selouani. Tous droits réservés. Projet développé dans le cadre d’un partenariat du CFRIA avec le Centre Anselme Chiasson de la bibliothèque Champlain de l’Université de Moncton et Assomption Vie.",
    thinking: "Recherche dans les archives…",
    retrieval: "Recherche dans les archives…",
    writing: "Préparation des résultats…",
    retry: "Relancer la recherche",
    revise: "Modifier la recherche",
    responseEmpty:
      "La recherche n’a produit aucune réponse. Précisez votre description et réessayez.",
    responseFailed:
      "La recherche s’est interrompue. Relancez la recherche ou modifiez votre question.",
    interrupted:
      "La recherche a été interrompue. Vous pouvez relancer ou modifier votre recherche.",
    emptyGallery:
      "Aucune photo à afficher. Vous pouvez préciser le lieu ou le sujet, ou parcourir les exemples dans le menu latéral.",
    enlarge: "Agrandir",
    openOriginal: "Ouvrir l’original",
    photoSingular: "photo",
    photoPlural: "photos",
    referencePrefix: "Cote",
  },
  en: {
    title: "Heritage Images",
    intro:
      "Explore historical Acadian photographs from the Centre d’études acadiennes Anselme-Chiasson (CEAAC). Describe a subject, place, or time period.",
    placeholder: "E.g. Caraquet harbour in 1950…",
    close: "Close",
    browseExamples: "Browse examples",
    filterExamples: "Filter examples (e.g. harbour)…",
    allTopics: "All",
    noExamplesMatch: "No example matches this filter.",
    footerAttribution:
      "© 2025 Rayen Ghali and Sid Ahmed Selouani. All rights reserved. Developed in partnership between CFRIA, the Anselme Chiasson Centre at the Université de Moncton’s Champlain Library, and Assumption Life.",
    thinking: "Searching the archives…",
    retrieval: "Searching the archives…",
    writing: "Preparing results…",
    retry: "Retry search",
    revise: "Edit search",
    responseEmpty:
      "The search returned no response. Add more details and try again.",
    responseFailed:
      "The search was interrupted. Retry the search or edit your question.",
    interrupted:
      "The search was interrupted. You can retry or edit your query.",
    emptyGallery:
      "No photographs to display. Try specifying a place or subject, or browse the examples in the sidebar.",
    enlarge: "Enlarge",
    openOriginal: "Open original",
    photoSingular: "photo",
    photoPlural: "photos",
    referencePrefix: "Ref.",
  },
};
