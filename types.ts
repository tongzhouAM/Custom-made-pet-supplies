
export enum Step {
  UPLOAD = 'UPLOAD',
  SELECT_STYLE = 'SELECT_STYLE',
  GENERATE_ART = 'GENERATE_ART',
  POSTER_PREVIEW = 'POSTER_PREVIEW',
  SELECT_PRODUCT = 'SELECT_PRODUCT',
  MOCKUP_RESULT = 'MOCKUP_RESULT'
}

export type ProductType = 'bowl' | 'water_bowl' | 'mat';

export type ArtStyle = 'oil-painting' | 'watercolor' | 'anime' | 'impressionist' | 'cyberpunk';

export interface StyleOption {
  id: ArtStyle;
  name: string;
  description: string;
  previewUrl: string;
}

export interface GeneratedArt {
  portraitUrl: string;
  wallpaperUrl: string;
  style: ArtStyle;
}

export interface ProductMockup {
  type: ProductType;
  imageUrl: string;
}
