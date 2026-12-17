interface PopupModel {
  title: string;
  message: string | (() => VNode) | VNode;
  confirmText?: string;
  cancelTetx?: string;
  showConfirm?: boolean;
  showCancel?: boolean;
  closeClick?: () => void;
  zIndex?: number;
  overlay?: boolean;
  confirmClick?: () => void;
  cancelClick?: () => void;
  modalStyle?: {
    '--head-color': string;
    '--bg-color': string;
    '--txt-color': string;
    '--cancel-bg-2': string;
    '--cancel-bg-1': string;
    '--confirm-bg-1': string;
    '--confirm-bg-2': string;
  };
}
interface PopupConfig extends PopupModel {
  show: boolean;
  overy: boolean;
}

interface PopupModelPage {
  closeable?: boolean;
  message: string | (() => VNode) | VNode;
  closeClick?: () => void;
  zIndex?: number;
}

interface PopupConfigPage extends PopupModelPage {
  show: boolean;
}

interface ICurrencyParams {
  Code: string; // 币种编码
  Idx: number; // 0;页码
  Lang: string; // 币种语言名称
  Size: number; // 0;
  Typ: number; // 0;	integer($int) 币种类型 0:所有币种，1:法币 2:虚拟币
}
interface OCurrencyParams {
  Id: number;
  Name: string;
  Image: string;
  Precision: number;
  Code: string;
  ChainName: string;
  ScoreRatio: string;
  QuickAmount: string;
  Typ: number;
}
