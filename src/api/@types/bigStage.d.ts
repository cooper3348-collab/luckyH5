interface ODynamicPageRow {
	Id: number;
	Content: string;
	ImageAs: string[];
	CreatedAt: string;
	IsPopular: number;
	IsTop: number;
	Nickname: string;
	Uid: number;
	UserAccount: string;
	UserLikeAs: string[];
}
interface ODynamicUnreadPageRow {
	Content: string;
	CreatedAt: string;
	Head: string;
	Image: string;
	Nickname: string;
	StageDynamicId: number;
	Typ: number;
	Uid: number;
	DynamicContent: string;
}
interface OuserInfoRow {
	BetAmount7?: string;
	Content?: string;
    NickName?: string;
	GiftList?: Array;
	Head?: string;
	Image?: string;
	ImageList?: Array;
	IsVisible?: boolean;
	LotteryList?: Array;
	ProfitAmount7?: string;
	RewardAmount7?: string;
	TotalRewardAmount?: string;
}
