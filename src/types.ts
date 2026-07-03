export interface LabelEntry {
  id: string;
  text: string;
  quantity: number;
  fontSize: number;
  bold: boolean;
  align: 'left' | 'center' | 'right';
  image?: string;
  shoeSize?: string;
  shoeSizeFontSize?: number;
  shoeSizeAlign?: 'left' | 'center' | 'right';
}

export interface ExpandedLabel {
  id: string;
  text: string;
  fontSize: number;
  bold: boolean;
  align: 'left' | 'center' | 'right';
  image?: string;
  shoeSize?: string;
  shoeSizeFontSize?: number;
  shoeSizeAlign?: 'left' | 'center' | 'right';
  entryIndex?: number;
}
