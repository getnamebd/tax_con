export type SliderStatus = 'Active' | 'Inactive';

export interface SliderItem {
  id: number;
  code: string;
  image_url: string;
  imageUrl: string;
  status: SliderStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface SliderFormPayload {
  image_url: string;
  imageFile?: File | null;
  status: SliderStatus;
}