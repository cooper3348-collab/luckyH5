<script setup lang="ts">
import { imgSrcReplace, showTableHtml } from '@/utils/imgSrcReplace';
import { onMounted, ref, reactive, computed, nextTick } from 'vue';
import { useUser, useConfig } from '@/store';
import { imgSrc } from '@/api/axios';
import { isImage, isVideo } from '@/utils/fileType'
import { daogtailieb, getCurrencyDetail, guanfdongtdianzan, guanfdongpnglum, guanfdongtiajiapl, touxiang, guangdtlinglumshanchu } from '@/api/dongtai';
import { getStageMaterialApi } from '@/api/bigStage'
import { getLangApi, t } from '@/i18n';
import ActionMenu from '../../me/components/ActionMenu.vue'
import CommentInput from '../../me/components/CommentInput.vue'
import { goReplace, goRoute } from '@/utils/route';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { getYbBalance, getYbFlow, interestTranOut, getUserInfo } from '@/api/user';
const clientHeight = ref(0); // 可视区域高度（需提前获取）
const piniaUserStore = useUser();
// 状态管理
const previewImgRes = ref(null)
const activeMenuIndex = ref(-1); // 当前激活的菜单索引（-1表示关闭）
const activeCommentIndex = ref(-1); // 当前激活的评论框索引
const menuStyle = ref({ top: '0px', left: '0px' }); // 菜单定位样式
const bonus = ref(100);
const Idx = ref(1);
const Size = ref(10);
const beijitnt = ref();
const touxiangd = ref();
const totalCount = ref(0); // 总条数
const showCount = ref(5); // 默认显示5条
const hasMore = ref(true); // 是否还有更多数据
const loadMore = ref(false)
const refreshing = ref(false); // 是否正在刷新
const headScrollSty = ref(false)

const visibleList = computed(() => {
	// 生成要显示的索引范围（0 到 showCount-1）
	return Array.from({ length: showCount.value }, (_, i) => i);
});

// 点击展示更多：显示全部
const showAll = () => {
	showCount.value = totalCount; // 将显示数量设为总条数
};

const loading = ref(false);
const momentsList = ref([]);

onLoad(() => {
	loadData()
	touxingnin()
});
const loadData = (page = 1, isLoadMore = false) => {
	Idx.value > 1 && (loadMore.value = true)

	daogtailieb({
		Idx: Idx.value,
		Size: Size.value,
	}).then((res) => {
		if (res.data && res.data.Rows) {
			// 数据转换：统一前后端数据结构
			const transformedData = res.data.Rows.map(moment => ({
				...moment,
				// 确保UserLikeAs是数组
				UserLikeAs: moment.UserLikeAs || [],
				// 确保CommentList是数组
				CommentList: moment.CommentList || [],
				// 评论控制状态（独立于其他动态）
				commentShowCount: 5, // 默认显示5条评论
				isShowAllComments: false, // 是否显示全部评论
				// 文本内容展开/收起状态
				isExpanded: false // 默认收起
			}));

			if (isLoadMore) {
				// 加载更多，追加数据
				momentsList.value = [...momentsList.value, ...transformedData];
			} else {
				// 首次加载，替换数据
				momentsList.value = transformedData;
			}
			// 更新总条数
			totalCount.value = res.data.Total || 0;
			getRichTextH()
			// 判断是否还有更多数据
			hasMore.value = momentsList.value.length < totalCount.value;
			if (refreshing.value) {
				uni.showToast({
					title: t('刷新成功'),
					icon: "none"
				})
			}
		}
	}).catch(error => {
		console.error('加载数据失败:', error);
	}).finally(() => {
		refreshing.value = false;
		loadMore.value = false
	})
};
// 下拉刷新
const onRefresh = () => {
	refreshing.value = true
	Idx.value = 1
	loadData()
};
const bjIsFinish = ref(false)
const touxingnin = () => {
	getStageMaterialApi().then((res) => {
		if (res.data) {
			beijitnt.value = res.data.OfficialDynamicImage
			touxiangd.value = res.data.OfficialDynamicHead
		}
	}).finally(() => {
		loading.value = false;
		bjIsFinish.value = true
	});
}
const handleSubmit = () => {
	loading.value = true;
	daogtailieb({ Idx: Idx, Size: Size }).then((res) => {
		console.log(res, 'res')
	}).finally(() => {
		loading.value = false;
	});
};

// 提交评论
const submitComment = (index, content) => {
	if (!content.trim()) return;

	// 确保评论列表列表存在
	if (!momentsList.value[index].CommentList) {
		momentsList.value[index].CommentList = [];
	}
	const userStore = uni.getStorageSync('save-login') || {};
	// 添加新评论（使用响应式的方式）
	// momentsList.value[index].CommentList.push({
	// 	Nickname: userStore.yy || '我',
	// 	Content: content,
	// 	time: '刚刚',
	// 	id: Date.now() // 生成临时ID
	// });
	console.log(momentsList.value[index].Id, 'momentsList.value[index]')
	console.log(replyToComment._rawValue, 'replyToComment.Id,')
	guanfdongtiajiapl({
		// OfficialDynamicCommentId:momentsList.value[index].Id,
		OfficialDynamicId: momentsList.value[index].Id, //方动态评论表ID
		OfficialDynamicCommentId: replyToComment._rawValue?.Id,
		Content: content,
	}).then((res) => {
		console.log(res, 'res')
		res.status.Code === "ES_1000" && uni.showToast({ icon: 'none', title: t('等待审核') });
	}).finally(() => {
		loading.value = false;
	});
	// 强制更新视图
	// momentsList.value = [...momentsList.value];
	activeCommentIndex.value = -1; // 关闭评论框
};

// 显示操作菜单
const showActionMenu = (event, index) => {
	// 获取当前按钮的选择器（通过 data-index 定位）
	const selector = `.dianjsf[data-index="${index}"]`;

	// 使用 UniApp 的选择器 API 获取元素位置
	uni.createSelectorQuery()
		.select(selector)
		.boundingClientRect(data => {
			if (data) {
				// 计算菜单位置（基于按钮位置）
				menuStyle.value = {
					top: `-20rpx`, // 按钮下方 5px
					right: `80rpx` // 向左偏移 140px
				};
				activeMenuIndex.value = index; // 显示菜单
			}
		})
		.exec(); // 执行查询
};

// 处理点赞

const handleLike = (index, item) => {
	try {
		// 未登录用户使用临时ID
		let currentUser = piniaUserStore.user.NickName

		// 如果是未登录用户，保存临时ID到本地存储
		// if (!userStore.yy) {
		// 	uni.setStorageSync('temp-user-id', currentUser);
		// }

		// 检查 momentsList 和目标项是否存在
		if (!momentsList.value || momentsList.value.length <= index) {
			console.error('找不到对应的动态项');
			return;
		}

		// 创建副本以触发响应式更新
		const updatedMoments = [...momentsList.value];
		const target = updatedMoments[index];

		// 确保 UserLikeAs 是数组
		if (!Array.isArray(target.UserLikeAs)) {
			target.UserLikeAs = [];
		}

		console.log('当前点赞状态:', item, '动态ID:', target.Id)

		// 立即更新UI状态（乐观更新）
		if (item) {
			// 取消点赞
			const likeIndex = target.UserLikeAs.indexOf(currentUser);
			if (likeIndex > -1) {
				target.UserLikeAs.splice(likeIndex, 1);
			}
			target.IsLike = false;
		} else {
			// 点赞
			target.UserLikeAs.unshift(currentUser);
			target.IsLike = true;
		}

		// 更新数据（触发响应式更新）
		momentsList.value = updatedMoments;

		// 调用API
		guanfdongtdianzan({
			OfficialDynamicId: target.Id,
			Typ: item ? 2 : 1, // 1-点赞, 2-取消点赞
		}).then((res) => {
			console.log('点赞API返回:', res)
			if (res.status && res.status.Code === 'ES_1000') {
				uni.showToast({
					icon: 'none',
					title: item ? t('取消点赞成功') : t('点赞成功')
				});
			} else {
				// API失败，回滚状态
				console.error('点赞API失败，回滚状态')
				const revertMoments = [...momentsList.value];
				const revertTarget = revertMoments[index];

				if (item) {
					// 回滚取消点赞
					revertTarget.UserLikeAs.push(currentUser);
					revertTarget.IsLike = true;
				} else {
					// 回滚点赞
					const likeIndex = revertTarget.UserLikeAs.indexOf(currentUser);
					if (likeIndex > -1) {
						revertTarget.UserLikeAs.splice(likeIndex, 1);
					}
					revertTarget.IsLike = false;
				}

				momentsList.value = revertMoments;
				uni.showToast({
					icon: 'none',
					title: res.status?.Msg || t('操作失败，请重试')
				});
			}
		}).catch(error => {
			console.error('点赞API调用失败:', error);
			// API失败，回滚状态
			const revertMoments = [...momentsList.value];
			const revertTarget = revertMoments[index];

			if (item) {
				// 回滚取消点赞
				revertTarget.UserLikeAs.push(currentUser);
				revertTarget.IsLike = true;
			} else {
				// 回滚点赞
				const likeIndex = revertTarget.UserLikeAs.indexOf(currentUser);
				if (likeIndex > -1) {
					revertTarget.UserLikeAs.splice(likeIndex, 1);
				}
				revertTarget.IsLike = false;
			}

			momentsList.value = revertMoments;
			uni.showToast({ icon: 'none', title: t('网络异常，请重试') });
		}).finally(() => {
			loading.value = false;
		});

		activeMenuIndex.value = -1; // 关闭菜单

	} catch (error) {
		console.error('处理点赞失败:', error);
		uni.showToast({ icon: 'none', title: t('处理失败，请重试') });
	}
};
// const handleLike = (index,item) => {
// 	try {
// 		const userStore = uni.getStorageSync('save-login') || {};
// 		console.log(userStore, 'userStore')
// 		// 检查当前用户是否存在
// 		if (!userStore || !userStore) {
// 			uni.showToast({ icon: 'none', title: t('请先登录') });
// 			return;
// 		}

// 		const currentUser = userStore.yy;

// 		// 检查 momentsList 和目标项是否存在
// 		if (!momentsList.value || momentsList.value.length <= index) {
// 			console.error('找不到对应的动态项');
// 			return;
// 		}

// 		// 创建副本以触发响应式更新
// 		const updatedMoments = [...momentsList.value];
// 		const target = updatedMoments[index];
// 		// console.log(target.Id,'target')
// 		// 确保 UserLikeAs 是数组
// 		if (!Array.isArray(target.UserLikeAs)) {
// 			target.UserLikeAs = [];
// 		}


// 		// 切换点赞状态
// 		const likeIndex = target.UserLikeAs.indexOf(currentUser);
// 		if (item==true) {
// 			console.log(target.Id, 'target.Id')
// 			guanfdongtdianzan({
// 				OfficialDynamicId: target.Id,
// 				Typ: 2,
// 			}).then((res) => {
// 				console.log(res, 'res')
// 				uni.showToast({ icon: 'none', title: '取消点赞' });
// 			}).finally(() => {
// 				loading.value = false;
// 			});
// 			// 取消点赞
// 			target.UserLikeAs.splice(likeIndex, 1);

// 		} else {
// 			console.log(target.Id, 'target.Id')
// 			guanfdongtdianzan({
// 				OfficialDynamicId: target.Id,
// 				Typ: 1,
// 			}).then((res) => {
// 				console.log(res, 'res')
// 				uni.showToast({ icon: 'none', title: '点赞成功' });
// 			}).finally(() => {
// 				loading.value = false;
// 			});
// 			// 点赞
// 			target.UserLikeAs.push(currentUser);


// 		}

// 		// 更新数据（触发响应式更新）
// 		momentsList.value = updatedMoments;

// 		// 强制DOM更新
// 		nextTick(() => {
// 			console.log('点赞状态已更新:', momentsList.value[index].UserLikeAs);
// 		});

// 		activeMenuIndex.value = -1; // 关闭菜单

// 	} catch (error) {
// 		console.error('处理点赞失败:', error);
// 	}
// };

// 处理评论
const handleComment = (index) => {
	activeCommentIndex.value = index; // 显示评论框

	activeMenuIndex.value = -1; // 关闭菜单
};
const quxiaopl = () => {
	activeCommentIndex.value = -1;
	replyToComment.value = null
};

const closeMenu = () => {
	activeMenuIndex.value = -1;
};
const pinglun = () => {
	activeCommentIndex.value = -1; // 关闭评论框pinglun

	replyToComment.value = null
}
// 点击“展示更多”：仅展开当前动态的全部评论
const showAllComments = (moment: any, index: number) => {

	// 检查是否已经加载了全部评论
	if (moment.isShowAllComments) {
		console.log('已经是全部评论了')
		return;
	}

	// 检查是否正在加载中
	if (moment.loadingComments) {
		console.log('正在加载中，请勿重复操作');
		return;
	}

	// 显示加载状态
	moment.loadingComments = true;
	// 计算当前已有评论数量，用于分页
	const currentCommentCount = Array.isArray(moment.CommentList) ? moment.CommentList.length : 0;
	const nextPage = (moment?.dongtpjfy || 0) + 1;
	console.log(`加载第 ${nextPage} 页评论`);
	guanfdongpnglum({
		Idx: 1,
		Size: 20,
		OfficialDynamicId: moment.Id
	}).then((res) => {
		console.log(res, 'res')
		if (res.data && res.data.List) {
			// 创建momentsList的副本，避免直接修改原数组
			const updatedMoments = [...momentsList.value];

			try {
				if (res.data && res.data.List && Array.isArray(res.data.List)) {
					// 确保CommentList是数组
					if (!Array.isArray(updatedMoments[index].CommentList)) {
						updatedMoments[index].CommentList = [];
					}

					// 方法1：使用Set去重（推荐）
					const existingCommentIds = new Set(
						updatedMoments[index].CommentList.map(comment => comment.Id)
					);

					const newComments = res.data.List.filter(
						comment => !existingCommentIds.has(comment.Id)
					);

					console.log(`去重前: ${res.data.List.length}条，去重后: ${newComments.length}条`);


					console.log(newComments, 'updatedMoments[index].CommentList')
					console.log(updatedMoments[index].CommentList, 'updatedMoments[index].CommentList')
					// 合并新评论
					updatedMoments[index].CommentList = [
						...updatedMoments[index].CommentList,
						...newComments
					];

					// 更新评论显示数量
					updatedMoments[index].commentShowCount = updatedMoments[index].CommentList.length;

					// 检查是否是否加载完所有评论
					const hasMoreComments = res.data.Total
						? updatedMoments[index].CommentList.length < res.data.Total
						: newComments.length === 20; // 如果没有Total，通过返回数量判断

					updatedMoments[index].isShowAllComments = !hasMoreComments;

					console.log(`总评论数: ${updatedMoments[index].CommentList.length}, 是否还有更多: ${hasMoreComments}`);

				} else {
					// 没有更多评论
					updatedMoments[index].isShowAllComments = true;
					console.log('没有更多评论了');
				}

				// 更新加载状态
				updatedMoments[index].loadingComments = false;

				// 更新momentsList，触发响应式更新
				momentsList.value = updatedMoments;
				moment.isShowAllComments = true; // 标记为显示全部
				moment.commentShowCount = moment.CommentList.length;
				// 强制DOM更新
				nextTick(() => {
					console.log('评论已更新到DOM');
				});

			} catch (error) {
				console.error('处理评论数据时出错:', error);
				updatedMoments[index].loadingComments = false;
				momentsList.value = updatedMoments;
				uni.showToast({ icon: 'none', title: t('处理评论失败') });
			}
		}

	}).catch(error => {
		console.error('加载评论失败:', error);
		moment.loadingComments = false;
		uni.showToast({ icon: 'none', title: t('加载评论失败') });
	});
};
// const showAllComments = (moment : any) => {
// 	moment.isShowAllComments = true; // 标记为显示全部
// 	moment.commentShowCount = moment.CommentList.length; // 显示数量设为评论总数
// };

// 计算当前动态需要显示的评论（根据自身状态）
const getVisibleComments = (moment: any) => {
	// 确保CommentList是数组
	if (!Array.isArray(moment.CommentList)) {
		return [];
	}
	return moment.CommentList.slice(0, moment.commentShowCount);
};

// 格式化点赞用户显示
const formatLikesDisplay = (userLikeAs) => {
	if (!Array.isArray(userLikeAs) || userLikeAs.length === 0) {
		return '';
	}

	// 只显示前3个用户，其余用"等X人"表示
	if (userLikeAs.length <= 3) {
		return `${userLikeAs.join('、')} ${t('点了赞')}`;
	} else {
		return `${userLikeAs.slice(0, 3).join('、')}...${t('等')}${userLikeAs.length}${t('人点了赞')}`;
	}
};


const getResourceType = (item) => {
	// 方式1：如果后端返回type字段，优先用type
	if (item.type) {
		return item.type === 'video' ? 'video' : 'image';
	}

	// 方式2：如果没有type，通过文件后缀判断
	const url = item.url || item; // 兼容字符串格式的url
	const videoExtensions = ['mp4', 'mov', 'avi', 'flv', 'wmv'];
	const ext = url.split('.').pop()?.toLowerCase();
	return videoExtensions.includes(ext) ? 'video' : 'image';
};





// 切换视频播放/暂停状态
const toggleVideoPlay = (momentIndex, resIndex, videoContext) => {
	const key = `${momentIndex}-${resIndex}`;
	if (!videoStates.value[key]) return;

	if (videoStates.value[key].playing) {
		videoContext.pause(); // 暂停
	} else {
		videoContext.play(); // 播放
	}
	// 更新状态（触发视图更新）
	videoStates.value[key].playing = !videoStates.value[key].playing;
};

// 切换全屏/退出全屏
const toggleFullScreen = (momentIndex, resIndex, videoContext) => {
	const key = `${momentIndex}-${resIndex}`;
	if (!videoStates.value[key]) return;

	if (videoStates.value[key].fullScreen) {
		videoContext.exitFullScreen(); // 退出全屏
	} else {
		videoContext.requestFullScreen(); // 进入全屏
	}
	// 更新状态
	videoStates.value[key].fullScreen = !videoStates.value[key].fullScreen;
};

// 监听视频天然事件（用于同步状态）
const handleVideoPlay = (momentIndex, resIndex) => {
	const key = `${momentIndex}-${resIndex}`;
	if (videoStates.value[key]) {
		videoStates.value[key].playing = true;
	}
};

const handleVideoPause = (momentIndex, resIndex) => {
	const key = `${momentIndex}-${resIndex}`;
	if (videoStates.value[key]) {
		videoStates.value[key].playing = false;
	}
};

const handleFullScreenChange = (momentIndex, resIndex, e) => {
	const key = `${momentIndex}-${resIndex}`;
	if (videoStates.value[key]) {
		videoStates.value[key].fullScreen = e.detail.fullScreen; // 同步全屏状态
	}
};
// 回复评论
const replyToComment = ref(null);
const handleReplyToComment = (index, comment) => {
	replyToComment.value = comment;
	activeCommentIndex.value = index;
};
function goBack() {
	uni.navigateBack()
};

// 监听滚动事件
const onScroll = (e: any) => {
	hasMore.value && !loadMore.value && loadData(Idx.value++, true);
};

function formatRelativeTime(timestamp) {
	// 获取当前时间戳（毫秒）
	const now = Date.now();

	let inputTime;

	// 检查输入是否为字符串格式的时间
	if (typeof timestamp === 'string') {
		// 尝试解析字符串格式的时间
		inputTime = new Date(timestamp).getTime();

		// 如果解析失败，尝试将其视为数字时间戳
		if (isNaN(inputTime)) {
			inputTime = new Date(Number(timestamp)).getTime();
		}
	}
	// 如果输入是数字，直接使用
	else if (typeof timestamp === 'number') {
		// 如果是10位时间戳，转换为13位
		if (timestamp.toString().length === 10) {
			inputTime = timestamp * 1000;
		} else {
			inputTime = timestamp;
		}
	}

	// 如果仍然无法解析，返回原始时间
	if (isNaN(inputTime)) {
		return timestamp.toString();
	}

	// 计算时间差（毫秒）
	const diff = now - inputTime;

	// 如果是未来时间，返回"刚刚"
	if (diff < 0) {
		return t("刚刚");
	}

	// 转换为秒
	const seconds = Math.floor(diff / 1000);

	// 1小时内（小于3600秒）
	if (seconds < 3600) {
		const minutes = Math.floor(seconds / 60);
		return `${minutes}${t('分钟前')}`;
	}

	// 24小时内（小于86400秒）
	if (seconds < 86400) {
		const hours = Math.floor(seconds / 3600);
		return `${hours}${t('小时前')}`;
	}

	// 大于24小时
	const days = Math.floor(seconds / 86400);
	return `${days}${t('天前')}`;
}
const previewImage = (index: number, data) => {
	previewImgRes.value?.show({
		index,
		list: data
	})
};
const dtplsc = (data) => {
	console.log(data, '111')

	uni.showModal({
		title: t('提示'),
		content: t('确定删除？'),
		success: async (res) => {
			if (res.confirm) {
				guangdtlinglumshanchu({
					Id: data,
				}).then((res) => {
					console.log(res, 'res.data99')
					res.status.Code === "ES_1000" && uni.showToast({ title: t('删除成功') })

				}).catch(error => {

				});


			}
		}
	})


}
const scrollView = (e: any) => {
	const scrollTop = e.detail.scrollTop
	if (scrollTop > 150) {
		headScrollSty.value = true
	} else {
		headScrollSty.value = false
	}
}
// 切换文本展开/收起状态
const toggleExpand = (item: any) => {
	item.isExpanded = !item.isExpanded;
};
const richTextHArr = ref([])
function getRichTextH() {
	nextTick(() => {
		momentsList.value.forEach((elm, index) => {
			const richTextId = `#rich-text-${index}`;
			const richTextActualId = `#rich-text-actual-${index}`;
			const query = uni.createSelectorQuery().in(this); // 绑定当前页面实例
			query
				.select(richTextId)
				.boundingClientRect(rect => {
					const richTextH = rect.height

					const queryActual = uni.createSelectorQuery().in(this); // 绑定当前页面实例
					queryActual
						.select(richTextActualId)
						.boundingClientRect(rectActua => {
							const richTextActuaH = rectActua.height
							console.log(richTextActuaH, richTextH)
							richTextHArr.value[index] = richTextActuaH > richTextH
						})
						.exec();
				})
				.exec();
		})
	})
}
</script>

<template>
	<umy-theme class="text-[#000]" :show="false">
		<nut-notify class-name="BInfoNotify" />
		<!-- 顶部栏 -->
		<view class="nav-bar f-row f-a-c f-j-c" v-show="bjIsFinish" :class="{ scroll: headScrollSty }">
			<uni-icons class="icons" type="left" size="22" @tap="goBack()"
				:color="headScrollSty || !beijitnt ? '#464d58 !important' : '#fff !important'"></uni-icons>
			<text class="text text-[#464d58] flex-1">{{ $t('官方动态') }}</text>
			<view class="w-[22px] h-[22px]"></view>
		</view>
		<!-- <view class="" style="height: 100vh; overflow-y: auto; padding-bottom: 100px;"> -->
		<scroll-view class="scroll-container" scroll-y @scrolltolower="onScroll" :scroll-with-animation="false"
			:refresher-enabled="true" :refresher-triggered="refreshing" @refresherrefresh="onRefresh"
			@scroll="scrollView" refresher-background="#f7f7f7">
			<view style="width: 100%; height: 530rpx;" class="bg-[#eef0f8]">
				<image class="tupdax" :src="imgSrc(beijitnt)" mode="aspectFill" />
			</view>

			<!-- 动态列表 -->
			<view class="bonusContent" style="color: #000;  " v-for="(item, index) in momentsList" :key="item.id"
				:data-id="item.id">

				<view style="display: flex; padding:30rpx 30rpx 30rpx 40rpx;">
					<image style="border-radius: 9rpx;" class="w-[80rpx] h-[80rpx]" :src="imgSrc(touxiangd)"
						mode="aspectFill" />
					<view class="flex-1 pl-[20rpx]">
						<view style="color: #5e6a9f; font-size: 28rpx; font-weight: 500;" class="flex f-a-c">
							{{ item.ShowName || $t('匿名用户') }}
							<image
								src="data:image/png;base64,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"
								mode="aspectFit" class="w-[31rpx] h-[31rpx] ml-[8rpx]"></image>
						</view>
						<view style="margin: 20rpx 0; font-size: 24rpx;" class="text-[#6b6b6b] w-[570rpx]">
							<view v-html="item.Content" class="rich-text-content" :id="'rich-text-' + index"
								:class="{ 'line-clamp-5': !item.isExpanded }" style="word-break: break-word"></view>
							<view v-html="item.Content" class="rich-text-content z-[-1] opacity-[0]"
								:id="'rich-text-actual-' + index"
								style="width:570rpx;position: fixed;right:-100px;top:-1000px">
							</view>
							<view v-if="richTextHArr.length === momentsList.length && richTextHArr[index]"
								class="text-[#586b96] mt-[10rpx]" @click="toggleExpand(item)">
								{{ item.isExpanded ? $t('收起') : $t('全文') }}
							</view>

						</view>
						<view v-if="item.ImageAs?.length" class="flex flex-wrap mb-[20rpx]"
							:class="item.ImageAs.length === 4 ? 'w-[400rpx]' : 'w-[100%]'">
							<view class="flex flex-wrap" v-for="(img, imgIndex) in item.ImageAs" :key="imgIndex">
								<template v-if="item.ImageAs.length === 1">
									<image v-if="isImage(img)" @click="previewImage(imgIndex, item.ImageAs)"
										:src="imgSrc(img)" mode="widthFix" style="width: 350rpx;" />
									<view v-if="isVideo(img)" class="bg-[#000]">
										<DomVideoPlayer :src="imgSrc(img)" controls
											style="width: 350rpx; height: 350rpx" />
									</view>
								</template>
								<template v-if="item.ImageAs.length > 1">
									<view style="width: 180rpx; height: 180rpx; padding: 3rpx; ">
										<image class="w-[100%] h-[100%]" @click="previewImage(imgIndex, item.ImageAs)"
											:src="imgSrc(img)" mode="scaleToFill" />
									</view>
								</template>
							</view>

						</view>
						<!-- 时间和操作按钮 -->
						<view class="flex j-s-e f-a-c" style="position: relative;">
							<view class="shiina">
								{{ formatRelativeTime(item.CreatedAt) || $t('未知时间') }}
							</view>
							<view @click.stop="showActionMenu($event, index)" :data-index="index" class="dianjsf"
								style="">
								<view class="daxiao"></view>
								<view class="daxiao"></view>
							</view>
							<!-- 弹出菜单 -->
							<action-menu v-if="activeMenuIndex === index" :IsLike="item.IsLike" :style="menuStyle"
								@like="handleLike(index, item.IsLike)" @comment="handleComment(index)"
								@close="activeMenuIndex = -1"></action-menu>

							<action-menu v-if="activeMenuIndex === index" :IsLike="item.IsLike" :style="menuStyle"
								@like="handleLike(index, item.IsLike)" @comment="handleComment(index)"
								@close="activeMenuIndex = -1">
							</action-menu>
						</view>

						<!-- 点赞和评论区域 -->
						<view v-if="item.UserLikeAs?.length || item.CommentList?.length"
							style=" background-color: #f6f6f6; border-radius: 10rpx; padding: 10rpx;margin-top: 20rpx;">
							<!-- 点赞区域 -->
							<view v-if="item.UserLikeAs?.length" class="flex f-a-c f-row">
								<uni-icons type="heart" size="16" color="#69709f !important"
									class="mr-[8rpx] pt-[3rpx]"></uni-icons>
								<view class="poingl">
									{{ formatLikesDisplay(item.UserLikeAs) }}
								</view>
							</view>

							<!-- 评论区域 -->
							<view v-if="item.CommentList?.length" class="comment-list pt-[8rpx]"
								:style="{ borderTop: item.UserLikeAs?.length ? '1px solid #efefef' : '0' }">
								<view v-for="(comment, commentIndex) in getVisibleComments(item)"
									:key="comment.id || commentIndex"
									style="display: flex; align-items: flex-start; flex-wrap: wrap; margin-bottom: 10rpx;font-size: 26rpx;">
									<view v-if="comment.IsReply == false" class="flex f-a-s">
										<image v-if="comment.IsOfficial" src="@/static/bigStage/icon/official.png"
											mode="widthFix" class="w-[60rpx] mr-[8rpx] pt-[3rpx]"></image>
										<navigator v-else :url="`/pages/bigStage/homepage?Uid=${comment.Uid}`"
											class="text-[#69709f] " hover-class="none">
											{{ comment.Nickname || comment.UserAccount }}：
										</navigator>
										<view class="flex-1"
											:class="comment.IsOfficial ? 'text-[red]' : 'text-[#4a4b4e]'"
											@click.stop="piniaUserStore.user.Id === comment.Uid ? dtplsc(comment.Id) : handleReplyToComment(index, comment)">
											{{ comment.Content || '' }}
										</view>
									</view>
									<view v-else class="flex f-a-s">
										<view class="flex f-a-c"
											:class="comment.IsOfficial ? 'text-[red]' : 'text-[#69709f]'">
											<image v-if="comment.IsOfficial" src="@/static/bigStage/icon/official.png"
												mode="widthFix" class="w-[60rpx] mr-[8rpx]"></image>
											<navigator v-else :url="`/pages/bigStage/homepage?Uid=${comment.Uid}`"
												hover-class="none">
												{{ comment.Nickname || comment.UserAccount }}
											</navigator>
											{{ $t('回复') }}
											<image v-if="comment.IsOfficial" src="@/static/bigStage/icon/official.png"
												mode="widthFix" class="w-[60rpx] mr-[8rpx]"></image>
											<navigator v-else :url="`/pages/bigStage/homepage?Uid=${comment.ReplyUid}`"
												hover-class="none">
												{{ comment.ReplyNickname || comment.ReplyUserAccount }}
											</navigator>：
										</view>
										<view class="flex-1"
											:class="comment.IsOfficial ? 'text-[red]' : 'text-[#4a4b4e]'"
											@click.stop="piniaUserStore.user.Id === comment.Uid ? dtplsc(comment.Id) : handleReplyToComment(index, comment)">
											{{ comment.Content || '' }}
										</view>
									</view>

								</view>


								<view v-if="item.CommentList.length >= item.commentShowCount && !item.isShowAllComments"
									class="show-more-btn" @click="showAllComments(item, index)"
									style="margin: 0 auto;  color: #69709f; font-size: 26rpx; ">
									{{ $t('查看更多回复') }}
								</view>
							</view>
						</view>

					</view>
				</view>


				<!-- 评论输入框 -->
				<comment-input class="pinglun" style="   " v-if="activeCommentIndex === index"
					@submit="submitComment(index, $event)" @cancel="quxiaopl"
					:reply-to="replyToComment"></comment-input>
			</view>

			<!-- 空白遮罩（点击关闭菜单） -->
			<view class="mask" v-if="activeMenuIndex !== -1" @click="closeMenu"></view>
			<view class="mask" v-if="activeCommentIndex !== -1" @click="pinglun"></view>
			<!-- </view> -->
			<!-- 加载更多提示 -->
			<view class="flex f-cc h-[100rpx] text-[#999]" style="text-align: center;font-size: 24rpx;">
				<view v-if="loadMore" class="flex f-cc">
					<uni-icons type="spinner-cycle" size="20" color="#999"></uni-icons>
					<text class="ml-[8rpx]">{{ $t('加载中') }}...</text>
				</view>
				<text v-if="!hasMore">{{ $t('没有更多了') }}</text>
			</view>
		</scroll-view>
		<umy-previewImg ref="previewImgRes"></umy-previewImg>
	</umy-theme>
</template>

<style lang="scss" scoped>
// 多行文本截断样式
.line-clamp-5 {
	display: -webkit-box;
	-webkit-line-clamp: 5;
	-webkit-box-orient: vertical;
	overflow: hidden;
	text-overflow: ellipsis;
}

.tupdax {
	width: 100%;
	height: 100%;
}

.pinglun {
	background-color: #f4f4f4;
	position: fixed;
	bottom: 0px;
	z-index: 111;
}

.shiina {
	color: #aeadad;
	font-size: 26rpx;
	font-weight: normal;
	font-stretch: normal;
	font-style: normal;
}

.dianjsf {
	width: 60rpx;
	height: 40rpx;
	border-radius: 6rpx;
	background-color: #F6F6F6;
	display: flex;
	justify-content: center;
	align-items: center;
}

.daxiao {
	background-color: #5D6B9E;
	border-radius: 50%;
	height: 10rpx;
	width: 10rpx;
	margin: 5rpx;
}

.poingl {
	color: #69709f;
	font-size: 26rpx;
	font-weight: normal;
	font-stretch: normal;
	font-style: normal;
}

.pljs {
	font-family: MicrosoftYaHei;
	font-size: 26rpx;
	font-weight: normal;
	font-stretch: normal;
	font-style: normal;
}

.dianzan {
	width: 300rpx;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

// 空白遮罩（点击关闭菜单）
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 99;
	background: transparent;
}

.comment-list {
	>view:last-child:not(.show-more-btn) {
		border-bottom: none !important;
		padding-bottom: 0 !important;
	}
}

.nav-bar {
	width: 100%;
	padding: 25rpx 30rpx;
	position: absolute;
	top: 0;
	left: 0;
	z-index: 999;
	// transition: all 0.3s;
	/* #ifdef APP-PLUS */
	padding-top: var(--status-bar-height);

	/* #endif */

	.text {
		opacity: 0;
		text-align: center;
	}

	&.scroll {
		background-color: #f3f4fa;

		.text {
			opacity: 1;
		}
	}
}

/* 富文本样式：固定行高（关键，保证计算准确） */
.rich-text-content {
	// line-height: 20px;
	// /* 自定义调整，统一行高 */
	// font-size: 13px;
	line-height: 1.8;
	width: 570rpx;
	/* 固定宽度，避免宽度变化导致高度异常 */
}

.rich-text-content {
	width: 100%;
	box-sizing: border-box;
}

/* 强制内部所有标签自动换行 */
.rich-text-content ::v-deep p,
.rich-text-content ::v-deep span,
.rich-text-content ::v-deep div,
.rich-text-content ::v-deep * {
	white-space: normal !important;
	word-break: break-all !important;
	overflow-wrap: break-word !important;
	word-wrap: break-word !important;
	max-width: 100% !important;
}

.scroll-container {
	width: 100%;
	height: 100%;
	/* 推荐用vh，确保在各种设备上占满屏幕高度 */
	// 确保滚动容器占据正确的高度
	box-sizing: border-box;
	background: #fff;
}

.unss {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.unsjf {
	margin-right: 3%;
	margin-bottom: 20rpx;
	display: flex;
}
</style>
