<script setup lang="ts">
	import { t } from "@/i18n";
	import { onMounted, ref, reactive, computed, nextTick, onUnmounted,getCurrentInstance } from 'vue';
	import { useUser, useConfig } from '@/store';
	import { goReplace, goRoute } from '@/utils/route';
	import { imgSrc, uploadFile } from '@/api/axios';
	import { getImgUrl } from '@/utils/staticimg';
	import { isImage, isVideo } from '@/utils/fileType'
	import { onLoad, onShow } from '@dcloudio/uni-app';
	import { getStageMaterialApi } from '@/api/bigStage'
	import { daogtailieb, getCurrencyDetail, guanfdongtdianzan, guanfdongpnglum, guanfdongtiajiapl, guanfdongtiajiapl_huifu, dongtaidashang, pinglunjiaz, pinglunshanchu } from '@/api/dawutai';
	import ActionMenu from './components/ActionMenu_dashang.vue'
	import ActionMenus from './components/ActionMenu.vue'
	import CommentInput from './components/CommentInput.vue'
	import DawutaiDashang from './dawutai_dashang'
	import { getYbBalance, getYbFlow, interestTranOut, getUserInfo } from '@/api/user';
	import { getUnreadList, setReadMsg, getHomeSelf } from '@/api/bigStage'
	import { setBgImg } from '@/api/bigStage'
  import UmyImg from "@/components/umy-img.vue";
	const dialogRef = ref();
	const userStore = useUser()
	// 状态管理
	const previewImgRes = ref(null)
	const activeMenuIndex = ref(-1); // 当前激活的菜单索引（-1表示关闭）
	const activeCommentIndex = ref(-1); // 当前激活的评论框索引
	const activeCommentds = ref(-1); // 当前激活的打赏
	const menuStyle = ref({ top: '0px', left: '0px' }); // 菜单定位样式
	const bonus = ref(100);
	const Idx = ref(1);
	const Size = ref(10);
	const Head = ref();
	const clientHeight = ref(0); // 可视区域高度（需提前获取）
	const dahsngsdeid = ref();
	const beijigntup = ref();
	const fengmian = ref([])
	const Content_gexingqkm = ref('')
	const refreshing = ref(false); // 是否正在刷新
	const loadingMore = ref(false); // 是否正在加载更多
	const noMoreData = ref(false); // 是否正在加载更多
	const NickName_nc = ref(); // 是否正在加载更多
	const NickName_ID = ref(); // 是否正在加载更多

	const Currency = computed(() => userStore.user.Currency);
	const dynamicBgUrl = ref(null); // 示例网络图片
	const pageList = ref([] as ODynamicUnreadPageRow[])
	const totalCount = ref(0); // 总条数
	const showCount = ref(1); // 默认显示5条



	const visibleList = computed(() => {
		// 生成要显示的索引范围（0 到 showCount-1）
		return Array.from({ length: showCount.value }, (_, i) => i);
	});

	// 点击展示更多：显示全部
	const showAll = () => {
		showCount.value = totalCount.value; // 将显示数量设为总条数
	};
	const detailData = ref({});
	const loading = ref(false);
	const momentsList = ref([]);
	const hasMore = ref(true); // 是否还有更多数据
	const loadMore = ref(false)
	const loadMoreStatus = ref(''); // 加载状态提示

	// anfdongtiaji	// 定义ICurrencyData接口
	interface ICurrencyData {
		[key : string] : any;
	}
	const configData = ref({} as ICurrencyData);

	// 模拟数据生成函数
	const generateMockData = (page = 1, pageSize = 10) => {
		const data = [];
		const startId = (page - 1) * pageSize + 1;

		for (let i = 0; i < pageSize; i++) {
			const id = startId + i;
			const likeCount = Math.floor(Math.random() * 20);
			const commentCount = Math.floor(Math.random() * 15);

			// 生成点赞用户列表
			const userLikeAs = [];
			for (let j = 0; j < likeCount; j++) {
				userLikeAs.push(`${t('用户')}${j + 1}`);
			}

			// 生成评论列表
			const commentList = [];
			for (let j = 0; j < commentCount; j++) {
				commentList.push({
					Id: j + 1,
					Nickname: `${t('评论用户')}${j + 1}`,
					Content: `${t('这是第')}${page}${t('页动态')}${i + 1}${t('的评论')}${j + 1}${t('内容')}`,
					IsReply: j % 3 === 0, // 每3条评论有1条是回复
					time: `${Math.floor(Math.random() * 24)}${t('小时前')}`
				});
			}

			// 随机生成1-3张图片/视频
			const mediaCount = Math.floor(Math.random() * 3) + 1;
			const imageAs = [];
			for (let j = 0; j < mediaCount; j++) {
				const isVideo = Math.random() > 0.7; // 30%概率是视频
				if (isVideo) {
					imageAs.push({
						url: 'https://example.com/video' + id + j + '.mp4',
						type: 'video'
					});
				} else {
					imageAs.push({
						url: 'https://example.com/image' + id + j + '.jpg',
						type: 'image'
					});
				}
			}

			data.push({
				id: id,
				ShowName: `${t('小时前')}用户${id}`,
				Content: `${t('这是第')}${page}${t('页的动态内容')}${i + 1}，${t('包含一些示例文本')}。`,
				ImageAs: imageAs,
				CreatedAt: Math.floor(Math.random() * 24),
				UserLikeAs: userLikeAs,
				CommentList: commentList,
				commentShowCount: 4,
				isShowAllComments: false
			});
		}

		return {
			Rows: data,
			Total: 50 // 模拟总共有50条数据
		};
	};
	onLoad(() => {
		// 首次加载数据
		loadData();
		touxiang()
		getStageMaterial()
	})
	onShow(() => {
		getPageList()
		beijgnsff()
	});
	// 加载数据
	const loadData = async (page = 1, isLoadMore = false) => {
		Idx.value > 1 && (loadMore.value = true)
		try {
			const res = await daogtailieb({
				Idx: Idx.value,
				Size: Size.value,
			});

			if (res.data && res.data.Rows) {
				// 先获取所有动态数据
				// const dynamics = res.data.Rows;

				// // 为每个动态加载评论
				// const transformedDataPromises = dynamics.map(async (moment) => {
				// 	try {
				// 		// 异步加载评论
				// 		const comments = await showAllCommentsfs(moment.Id);


				// 		return {
				// 			...moment,
				// 			UserLikeAs: moment.UserLikeAs || [],
				// 			CommentList: comments, // 这里是已经加载的评论数组
				// 			commentShowCount: 5,
				// 			isShowAllComments: false,
				// 			loadingComments: false,// 添加加载状态
				// 			dongtpjfy: 1
				// 		};
				// 	} catch (error) {
				// 		return {
				// 			...moment,
				// 			UserLikeAs: moment.UserLikeAs || [],
				// 			CommentList: [], // 出错时返回空数组
				// 			commentShowCount: 0,
				// 			isShowAllComments: true, // 标记为已加载全部（实际是加载失败）
				// 			loadingComments: false
				// 		};
				// 	}
				// });

				// 等待所有评论加载完成
				const transformedData = res.data.Rows.map(elm => {
					return {
						...elm,
						commentShowCount: 5,
						isShowAllComments: false,
						isExpanded: false // 默认收起
					}
				})

				console.log('转换后的数据:', transformedData);

				if (isLoadMore) {
					momentsList.value = [...momentsList.value, ...transformedData];
				} else {
					momentsList.value = transformedData;
				}

				totalCount.value = res.data.Total || 0;
				hasMore.value = momentsList.value.length < totalCount.value;
			}
			if (refreshing.value) {
				uni.showToast({
					title: t('刷新成功'),
					icon: "none"
				})
			}
		} catch (error) {
			console.error('加载数据失败:', error);

		} finally {
			refreshing.value = false;
			loadMore.value = false
		}
	};


	const showAllCommentsfs = async (id) => {
		try {
			console.log('请求评论数据，ID:', id);

			// 确保返回一个Promise
			const res = await pinglunjiaz({
				Idx: 1,
				Size: 50,
				StageDynamicId: id
			});

			console.log('评论接口返回:', res);

			// 确保返回的是数组
			if (res && res.data && Array.isArray(res.data.Rows)) {
				console.log('返回评论数组，长度:', res.data.Rows);
				return res.data.Rows; // 返回数组
			} else {
				console.log('接口返回格式不正确，返回空数组');
				return []; // 返回空数组
			}

		} catch (error) {
			console.error('加载评论失败:', error);
			uni.showToast({ icon: 'none', title: t('加载评论失败') });
			return []; // 出错时返回空数组
		}
	};
	const getPageList = async () => {
		const res = await getUnreadList()
		pageList.value = res.data
		console.log(pageList.value, 'pageList.value')
	}

	// 处理加载失败重试
	const retryLoad = () => {
		if (hasMore.value) {
			loadData(Idx.value, true);
		}
	};
	const bjIsFinish = ref(false)
	const beijgnsff = () => {

		getHomeSelf().then((res) => {
			console.log(res.data.Image, 'res111')
			beijigntup.value = res.data.Image
			Content_gexingqkm.value = res.data.Content
		}).finally(() => {
			loading.value = false;
			bjIsFinish.value = true
		});
	};
	const touxiang = () => {
		getUserInfo().then((res) => {
			console.log(res.data, 'data999')
			Head.value = res.data.Head
			NickName_nc.value = res.data.NickName
			NickName_ID.value = res.data.Id
			// detailData.value = res.data.Id
			// if (res.data) {
			//   detailData.value = res.data;
			// }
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
		if (replyToComment._rawValue == null) {
			guanfdongtiajiapl({
				// OfficialDynamicCommentId:momentsList.value[index].Id,
				StageDynamicId: momentsList.value[index].Id, //方动态评论表ID
				// OfficialDynamicCommentId:replyToComment._rawValue.Id,
				Content: content,
			}).then((res) => {
				console.log(res, 'res')
				res.status.Code === "ES_1000" && uni.showToast({ icon: 'none', title: t('等待审核') });
			}).finally(() => {
				loading.value = false;
			});
		} else {
			guanfdongtiajiapl_huifu({

				StageDynamicCommentId: replyToComment._rawValue.Id, //

				ReplyContent: content,
			}).then((res) => {
				console.log(res, 'res')
				res.status.Code === "ES_1000" && uni.showToast({ icon: 'none', title: t('等待审核') });
			}).finally(() => {
				loading.value = false;
			});
		}
		// 强制更新视图
		// momentsList.value = [...momentsList.value];
		activeCommentIndex.value = -1; // 关闭评论框
	};

	// 显示操作菜单
	const showActionMenu = (event, index, Id) => {
		console.log(Id, 'Id')
		dahsngsdeid.value = Id
		// 获取当前按钮的选择器（通过 data-index 定位）
		const selector = `.dianjsf[data-index="${index}"]`;

		// 使用 UniApp 的选择器 API 获取元素位置
		uni.createSelectorQuery()
			.select(selector)
			.boundingClientRect(data => {
				if (data) {
					// 计算菜单位置（基于按钮位置）
					menuStyle.value = {
						top: `-12rpx`, // 按钮下方 5px
						right: `80rpx` // 向左偏移 140px
					};
					activeMenuIndex.value = index; // 显示菜单
				}
			})
			.exec(); // 执行查询
	};
	const piniaUserStore = useUser()
	// 处理点赞
	const handleLike = (index, item) => {
		try {

			let currentUser = { Uid: piniaUserStore.user.Id, NickName: piniaUserStore.user.NickName }

			// // 如果是未登录用户，保存临时ID到本地存储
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

			// 确保 UserLikeList 是数组
			if (!Array.isArray(target.UserLikeList)) {
				target.UserLikeList = [];
			}

			console.log('当前点赞状态:', item, '动态ID:', target.Id)
			console.log('当前用户:', currentUser)
			console.log('点赞列表:', target.UserLikeList)

			// 立即更新UI状态（乐观更新）
			if (item) {
				// 取消点赞 - 确保从点赞列表中移除当前用户
				const likeIndex = target.UserLikeList.findIndex(u => u.Uid === currentUser.Uid);
				console.log('取消点赞，用户索引:', likeIndex)
				if (likeIndex > -1) {
					// 创建新数组而不是修改原数组，确保响应式更新
					target.UserLikeList = target.UserLikeList.filter(u => u.Uid !== currentUser.Uid);
					console.log('取消点赞后列表:', target.UserLikeList)
				}
				target.IsLike = false;
			} else {
				// 点赞
				target.UserLikeList.unshift(currentUser);
				target.IsLike = true;
			}

			// 更新数据（触发响应式更新）
			momentsList.value = updatedMoments;

			// 调用API
			guanfdongtdianzan({
				StageDynamicId: target.Id,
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
						revertTarget.UserLikeList.push(currentUser);
						revertTarget.IsLike = true;
					} else {
						// 回滚点赞
						const likeIndex = revertTarget.UserLikeList.findIndex(u => u.Uid === currentUser.Uid);
						if (likeIndex > -1) {
							revertTarget.UserLikeList.splice(likeIndex, 1);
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
					revertTarget.UserLikeList.push(currentUser);
					revertTarget.IsLike = true;
				} else {
					// 回滚点赞
					const likeIndex = revertTarget.UserLikeList.findIndex(u => u.Uid === currentUser.Uid);
					if (likeIndex > -1) {
						revertTarget.UserLikeList.splice(likeIndex, 1);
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
		activeCommentIndex.value = -1
		activeMenuIndex.value = -1;


	};

	const pinglun = () => {
		activeCommentIndex.value = -1; // 关闭评论框pinglun
		replyToComment.value = null
	}

	// 点击“展示更多”：仅展开当前动态的全部评论


	const showAllComments = (moment : any, index : number) => {
		console.log('加载评论', moment.dongtpjfy, index);

		// 检查是否已经加载了全部评论
		if (moment.isShowAllComments) {
			console.log('已经是全部评论了');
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
		pinglunjiaz({
			Idx: nextPage, // 计算当前页码
			Size: 20,
			StageDynamicId: moment.Id
		}).then((res) => {
			console.log('评论接口返回:', res);

			// 创建momentsList的副本
			const updatedMoments = [...momentsList.value];

			try {
				if (res.data && res.data.Rows && Array.isArray(res.data.Rows)) {
					// 确保CommentList是数组
					if (!Array.isArray(updatedMoments[index].CommentList)) {
						updatedMoments[index].CommentList = [];
					}

					// 方法1：使用Set去重（推荐）
					const existingCommentIds = new Set(
						updatedMoments[index].CommentList.map(comment => comment.Id)
					);

					const newComments = res.data.Rows.filter(
						comment => !existingCommentIds.has(comment.Id)
					);

					console.log(`去重前: ${res.data.Rows.length}条，去重后: ${newComments.length}条`);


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

		}).catch(error => {
			console.error('加载评论失败:', error);
			moment.loadingComments = false;
			uni.showToast({ icon: 'none', title: t('加载评论失败') });
		});
	};
	// 计算当前动态需要显示的评论（根据自身状态）
	const getVisibleComments = (moment : any) => {
		// 确保CommentList是数组
		console.log(moment)
		if (!Array.isArray(moment.CommentList)) {
			return [];
		}
		return moment.CommentList.slice(0, moment.commentShowCount);
	};

	// 格式化点赞用户显示（超出3人时的结尾文字）
	const formatLikesExtraText = (userLikeList) => {
		if (!Array.isArray(userLikeList) || userLikeList.length === 0) return '';
		if (userLikeList.length > 3) {
			return `...${t('等')}${userLikeList.length}${t('人点了赞')}`;
		}
		return ` ${t('点了赞')}`;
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



	// 视频状态管理
	const videoStates = reactive({});

	// 初始化视频状态
	const initVideoState = (momentIndex, resIndex) => {
		const key = `${momentIndex}-${resIndex}`;
		if (!videoStates[key]) {
			videoStates[key] = {
				playing: false,
				fullScreen: false
			};
		}
	};

	// 切换视频播放/暂停状态
	const toggleVideoPlay = (momentIndex, resIndex, videoContext) => {
		const key = `${momentIndex}-${resIndex}`;
		if (!videoStates[key]) return;

		if (videoStates[key].playing) {
			videoContext.pause(); // 暂停
		} else {
			videoContext.play(); // 播放
		}
		// 更新状态（触发视图更新）
		videoStates[key].playing = !videoStates[key].playing;
	};

	// 切换全屏/退出全屏
	const toggleFullScreen = (momentIndex, resIndex) => {
		const key = `${momentIndex}-${resIndex}`;
		if (!videoStates[key]) return;

		// 在实际项目中，这里应该获取video元素并调用全屏API
		// 由于示例中没有实际的视频元素引用，这里只更新状态
		videoStates[key].fullScreen = !videoStates[key].fullScreen;
	};

	// 监听视频天然事件（用于同步状态）
	const handleVideoPlay = (momentIndex, resIndex) => {
		const key = `${momentIndex}-${resIndex}`;
		if (videoStates[key]) {
			videoStates[key].playing = true;
		}
	};

	const handleVideoPause = (momentIndex, resIndex) => {
		const key = `${momentIndex}-${resIndex}`;
		if (videoStates[key]) {
			videoStates[key].playing = false;
		}
	};

	const handleFullScreenChange = (momentIndex, resIndex, e) => {
		const key = `${momentIndex}-${resIndex}`;
		if (videoStates[key]) {
			videoStates[key].fullScreen = e.detail.fullScreen; // 同步全屏状态
		}
	};
	// 回复评论
	const replyToComment = ref(null);
	const handleReplyToComment = (index, comment) => {
		replyToComment.value = comment;
		activeCommentIndex.value = index;
	};

	function datur() {



		goRoute('/pages/bigStage/publish');
	};

	// // 模拟打赏功能
	// function dashangde(index) {
	// 	uni.showToast({
	// 		title: '打赏功能已触发',
	// 		icon: 'none'
	// 	});
	// 	activeCommentds.value = -1; // 关闭菜单
	// };
	// 处理打赏
	function handleDashang(index) {
		console.log(index, 'index')
		activeCommentds.value = index; // 显示打赏页面
		activeMenuIndex.value = -1; // 关闭菜单
	};




	function touxjint(id = '') {
		uni.navigateTo({
			url: `/pages/bigStage/homepage?Uid=${id}`
		});
	};
	function xiangq(id) {
		console.log(id, 'id')
		uni.navigateTo({

			url: `/pages/bigStage/dawutai_xiangqing?dynamicId=${id}`
		});
		// goRoute('/pages/me/dawutai_xiangqing');
	};
	function quxiaopls() {
		activeCommentds.value = -1
	};
	function fanuhsg(index, content) {
		console.log(content.id, 'df')
		console.log(dahsngsdeid)
		const password = String(content.mima);
		dongtaidashang({
			StageDynamicId: dahsngsdeid.value,
			StageDynamicRewardGiftId: content.id,
			WithdrawPassword: password,
		}).then((res) => {
			if (res.status.Code === "ES_1000") {
				activeCommentds.value = -1
				uni.showToast({
					title: t('打赏成功'),
					icon: "none"
				});
			}

		}).catch(error => {

		});
	}
	function tiaohzsf() {
		uni.navigateTo({
			url: `/pages/bigStage/msg`
		});
	};
	function goBack() {
		// const mConfig = useConfig();
		// const pages = getCurrentPages();
		// const last = pages[pages.length - 2] as any;
		// if (last) {
		// 	goReplace({ url: decodeURIComponent(last.$page.fullPath) });
		// } else {
		// 	const last = uni.getStorageSync('last-home-page');
		// 	mConfig.setNavName(last != 'TAB1' ? last || 'CUSTOMHOME' : 'CUSTOMHOME');
		// 	// uni.reLaunch({ url: '/pages/view/index' });
		// 	// uni.navigateBack();
		// }
		// const last = uni.getStorageSync('last-home-page');
		// if (last == 'TAB1' || !last) mConfig.setNavName('CUSTOMHOME');
		// else mConfig.setNavName(last);
		uni.navigateBack()
	};

	// 监听滚动事件
	const onScroll = (e : any) => {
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
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
			return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
		} else {
			return imgSrc(src)
		}
	}

	const previewImage = (index : number, data) => {
		// const fsf = []
		// data.forEach((item, index) => {

		// 	fsf.push(imgSrc(item.Image))
		// })
		// console.log(data,'index')
		// uni.previewImage({
		// 	urls: fsf,
		// 	current: index
		// })

		previewImgRes.value?.show({
			index,
			list: data.map(elm => elm.Image)
		})
	};

	const onConfirmClickgb = () => {
		dialogRef.value.close()

	};
	const chooseImage = () => {

		uni.chooseImage({
			count: 1,
			success: (res) => {
				// data.uploadType = 'image'
				const beingjts = [...res.tempFilePaths]
				// console.log(fengmian.value,'value')

				const uploadPromises = beingjts.map((filePath) => {
					return uploadSingleFile(filePath).then(path => {
						// 更新进度
						// completed++;
						// uni.showLoading({
						// 	title: `上传中(${completed}/${total})`,
						// });
						// console.log(uploadPromises,'uploadPromises')
						fengmian.value = path
						beijingtupshagnc(path)
					});

				});



			}
		});
	};
	const beijingtupshagnc = (path) => {
		// ({ path })

		setBgImg({
			Image: path,
		}).then((res) => {
			console.log(res.data, 'res.data99')
			if (res.status.Code === "ES_1000") {
				beijigntup.value = path
				uni.showToast({ title: t('设置成功'), icon: 'none' });
				dialogRef.value.close()
			}

		}).catch(error => {

		});
	}

	const uploadSingleFile = (filePath : string) => {
		return new Promise<string>((resolve, reject) => {
			// 显示上传中状态
			const fileName = filePath.split('/').pop() || Date.now().toString();
			uploadFile(fileName, filePath)
				.then((res : any) => {
					if (res?.status?.Code === 'ES_1000') {
						// 上传成功，返回文件路径
						resolve(res.data?.FilePath || '');
					} else {
						// 上传失败
						reject(new Error(res?.status?.Msg || t('上传失败')));
					}
				})
				.catch(err => {
					reject(err);
				});
		});
	};

	// 滚动事件处理
	//  const onScroll=(event) =>{
	//   scrollTop = event.detail.scrollTop
	// };

	// 下拉刷新
	const onRefresh = () => {
		console.log(12)
		refreshing.value = true

		noMoreData.value = false

		// 模拟网络请求
		// setTimeout(() => {
		Idx.value = 1
		loadData()
		// }, 1000)
	};

	const dtplsc = (data) => {
		uni.showModal({
			title: t('提示'),
			content: t('确定删除？'),
			success: async (res) => {
				if (res.confirm) {
					pinglunshanchu({
						StageDynamicCommentId: data,
					}).then((res) => {
						if (res.status.Code === "ES_1000") {
							uni.showToast({ title: t('删除成功'), icon: 'none' })
							loadData()
						}
					}).catch(error => {

					});


				}
			}
		})
	}
	//

	// 切换文本展开/收起状态
	const toggleExpand = (item : any) => {
		item.isExpanded = !item.isExpanded;
	};

	const headScrollSty = ref(false)
	const scrollView = (e : any) => {
		const scrollTop = e.detail.scrollTop
		if (scrollTop > 150) {
			headScrollSty.value = true
		} else {
			headScrollSty.value = false
		}
	}

	const PopularImage = ref('')
	function getStageMaterial() {
		getStageMaterialApi().then((res) => {
			if (res.data) {
				PopularImage.value = res.data.PopularImage
			}
		})
	}
	const delItem =(data)=>{
		momentsList.value.forEach((elm,idx)=>{
			console.log(elm.Id)
			if(elm.Id == data.id){
				momentsList.value.splice(idx, 1)
			}
		})
	}
	// 1. 获取当前页面实例
	const instance = getCurrentInstance();
	instance.proxy.delItem = delItem;
	defineExpose({
	  delItem
	});
</script>

<template>
	<umy-theme class="text-[#000]" :show="false">
		<nut-notify class-name="BInfoNotify" />
		<!-- 顶部栏 -->
		<!-- <view class="nav-bar flex j-s-e f-a-c">
			<uni-icons type="left" @tap="goBack" size="22" color="#464d58 !important" />
			<view class="fz-16 text-[#464d58]">
				{{ $t('大舞台') }}
			</view>
			<uni-icons @tap="datur" type="camera-filled" size="26" color="#6371a1 !important" />
		</view> -->
		<view class="nav-bar flex j-s-e f-a-c" v-show="bjIsFinish" :class="{scroll:headScrollSty}">
			<uni-icons class="icons" type="left" size="22" @tap="goBack()"
				:color="headScrollSty || !beijigntup?'#464d58 !important':'#fff !important'"></uni-icons>
			<view class="text text-[#464d58]">
				{{ $t('大舞台') }}
			</view>
			<uni-icons type="camera-filled" size="26" @tap="datur"
				:color="headScrollSty || !beijigntup?'#6371a1 !important':'#fff !important'" />
		</view>
		<scroll-view class="scroll-container" :show-scrollbar="false" :scroll-y="true" :scroll-with-animation="false" @scrolltolower="onScroll"
			:refresher-enabled="true" :refresher-triggered="refreshing" @refresherrefresh="onRefresh"
			@scroll="scrollView" refresher-background="#f7f7f7">
			<view class="h-[580rpx]">
				<view class="bg-wall w-[100%] h-[480rpx] bg-[#eef0f8]" style="position: relative">
					<image v-show="beijigntup" :src="imgSrc(beijigntup)" mode="aspectFill" class="w-[100%] h-[100%]">
					</image>
					<view class="f-col f-a-e" style="position: absolute; top:385rpx; right: 20rpx"
						@tap.stop="touxjint()">
            <view class="f-row f-a-c">
              <view class="mr-[20rpx] ">
                <text class="text-profile-nickname font-[700] text-[white]">{{NickName_nc}}</text>
              </view>
              <umy-img :src="imgSrc(Head)" class="w-[138rpx] h-[138rpx] rounded-[26rpx]" />
            </view>
						<view style="text-align: right"
							class="text-signature-placeholder text-[#a0adc3] w-[210rpx] mt-[8rpx] word-break">
							{{ Content_gexingqkm || $t('暂未设置个性签名') }}
						</view>
					</view>
				</view>
				<view class="flex f-cc">
					<view class="weidu" @click="tiaohzsf" v-if="pageList.length>0">
						<view class="tuibao flex f-cc">
							<uni-icons type="person" color="#F0F0F0" size="20" style="color:  #CCCCCC;"></uni-icons>
						</view>
						<view class="flex-1" style="color: #fff;text-align: right;">
							{{pageList.length>99?'99+':pageList.length}}
							{{$t('条信息')}}
						</view>

					</view>
				</view>
			</view>


			<!-- 动态列表 -->
			<view style="color: #000;  " v-for="(item, index) in momentsList" :key="item.id" :data-id="item.id">
				<view style="display: flex; padding:30rpx 26rpx  ">
          <umy-img :src="imgSrc(item.Head)" class="w-[80rpx] h-[80rpx] rounded-[26rpx]" mode="aspectFill" :defaultImg="`@/static/lottery/me/head/0.jpg`" @tap.stop="touxjint(item.Uid)"/>
					<view class="flex-1 pl-[20rpx]">

						<view style="font-size: 28rpx; font-weight: 500;" class="text-[#5e6a9f] flex f-a-c"
							@tap.stop="touxjint(item.Uid)">
							{{ item.Nickname || item.UserAccount }}
							<image v-if="item.IsPopular && PopularImage" :src="imgSrc(PopularImage)" mode="heightFix"
								class="h-[45rpx] ml-[6rpx]"></image>
						</view>
						<view style="margin: 20rpx 0;font-size: 26rpx;" class="text-[#6b6b6b]" @click="xiangq(item.Id)">
							<view v-html="item.Content.replace(/\n/g, '<br/>')"
								:class="{ 'line-clamp-5': !item.isExpanded }" style="word-break: break-word">
							</view>
							<view v-if="item.Content && item.Content.length > 100" class="text-[#586b96] mt-[10rpx]"
								@click="toggleExpand(item)">
								{{ item.isExpanded ? $t('收起') : $t('全文') }}
							</view>
						</view>

						<view v-if="item.ImageList?.length" class="flex flex-wrap mb-[20rpx]"
							:class="item.ImageList.length === 4?'w-[400rpx]':'w-[100%]'">
							<template v-if="item.ImageList.length>1">
								<view style="display: flex;width: 180rpx; height: 180rpx"
									v-for="(img, imgIndex) in item.ImageList" :key="imgIndex">
									<view style="width: 100%; height: 100%; padding: 3rpx; "
										v-if="isImage(img.Image)">
										<image class="unss" style="" @click="previewImage(imgIndex,item.ImageList)"
											:src="imgSrc(img.Image)" mode="aspectFill" />
									</view>
								</view>
							</template>
							<template v-if="item.ImageList.length==1">
								<view v-for="(img, imgIndex) in item.ImageList" :key="imgIndex">
									<image v-if="isImage(img.Image)"
										@click="previewImage(imgIndex,item.ImageList)" :src="imgSrc(img.Image)" class="w-[400rpx] h-[400rpx]"
										mode="aspectFill"  />
									<view v-if="isVideo(img.Image)" class="bg-[#000]">
										<DomVideoPlayer :src="imgSrc(img.Image)" controls
											style="width: 350rpx; height: 350rpx" />
									</view>
								</view>

							</template>

						</view>
						<!-- 时间和操作按钮 -->
						<view class="flex j-s-e f-a-c" style="position: relative;">
							<view class="text-feed-secondary text-[#aeadad]">
								{{formatRelativeTime(item.CreatedAt) || $t('未知时间') }}
							</view>
							<view @click.stop="showActionMenu($event, index ,item.Id)" :data-index="index"
								class="dianjsf" style="" v-if="item.ReviewStatus==2">

								<view class="daxiao"></view>
								<view class="daxiao"></view>
							</view>

							<!-- 弹出菜单 -->

							<!-- <view v-if="NickName_ID!=item.Uid"> -->
							<action-menu v-if="activeMenuIndex === index" :IsLike="item.IsLike" :Id="NickName_ID"
								:Uid="item.Uid" :IsReward="item.IsReward" :style="menuStyle" @like="handleLike(index, item.IsLike)"
								@comment="handleComment(index)" @close="activeMenuIndex = -1"
								@dashang="handleDashang(index)">
							</action-menu>
							<!-- </view> -->
							<!-- <view  v-if="NickName_ID==item.Uid"> -->
							<!-- <action-menus v-if="activeMenuIndex === index" :style="menuStyle" @like="handleLike(index)"
							@comment="handleComment(index)" @close="activeMenuIndex = -1"
							@dashang="handleDashang(index)">
						</action-menus> -->
							<!-- </view> -->

						</view>

						<!-- 点赞和评论区域 -->
						<view v-if="item.UserLikeList?.length ||item.CommentList?.length"
							style=" background-color: #f6f6f6; border-radius: 10rpx; padding: 10rpx;margin-top: 20rpx;">
							<!-- 点赞区域 -->
							<view v-if="item.UserLikeList?.length" class="flex f-a-c" >
								<uni-icons type="heart" size="16" color="#69709f !important"
									class="mr-[8rpx] pt-[3rpx]"></uni-icons>
								<view class="poingl flex flex-wrap f-a-c">
									<template v-for="(likeUser, likeIdx) in item.UserLikeList.slice(0, 3)" :key="likeUser.Uid">
										<navigator :url="`/pages/bigStage/homepage?Uid=${likeUser.Uid}`" hover-class="none" class="text-[#69709f]">{{ likeUser.NickName }}</navigator>
										<text v-if="likeIdx < item.UserLikeList.slice(0, 3).length - 1">、</text>
									</template>
									<text>{{ formatLikesExtraText(item.UserLikeList) }}</text>
								</view>
							</view>

							<!-- 评论区域 -->
							<view v-if="item.CommentList?.length" class="comment-list pt-[8rpx]"
								:style="{borderTop:item.UserLikeList?.length? '1px solid #efefef':'0'}">
								<view v-for="(comment, commentIndex) in getVisibleComments(item)"
									:key="comment.id || commentIndex" class="text-feed-secondary"
									style="display: flex; align-items: flex-start; flex-wrap: wrap; margin-bottom:10rpx;">
									<view v-if="!comment.IsComment" class="flex f-a-c">
										<view v-if="comment.IsOfficial" class="text-[red] flex f-a-c">
											<image src="@/static/bigStage/icon/official.png" mode="widthFix"
												class="w-[60rpx] mr-[8rpx]"></image>
											{{$t('打赏')}}{{comment.GiftName}}
										</view>
										<template v-else>
											<navigator :url="`/pages/bigStage/homepage?Uid=${comment.Uid}`"
												class="text-[#69709f] " hover-class="none">
												{{ comment.Nickname || comment.UserAccount}}：
											</navigator>
											<text class="text-[#03d164]">{{$t('打赏')}}{{comment.GiftName}}</text>
										</template>
										<image :src="imgSrc(comment.GiftImage)" mode="aspectFill"
											class="w-[30rpx] h-[30rpx] ml-[5rpx]"> </image>
									</view>
									<template v-else>
										<view v-if="comment.IsReply==false" class="flex f-a-s">
											<image v-if="comment.IsOfficial" src="@/static/bigStage/icon/official.png"
												mode="widthFix" class="w-[60rpx] mr-[8rpx] pt-[3rpx]"></image>
											<navigator v-else :url="`/pages/bigStage/homepage?Uid=${comment.Uid}`"
												class="text-[#69709f] " hover-class="none">
												{{ comment.Nickname || comment.UserAccount}}：
											</navigator>
											<view class="flex-1"
												:class="comment.IsOfficial?'text-[red]':'text-[#4a4b4e]'"
												@click.stop="piniaUserStore.user.Id === comment.Uid ? dtplsc(comment.Id): handleReplyToComment(index, comment)">
												{{ comment.Content || '' }}
											</view>
										</view>
										<view v-else class="flex f-a-s">
											<view class="flex f-a-c"
												:class="comment.IsOfficial?'text-[red]':'text-[#69709f]'">
												<image v-if="comment.IsOfficial"
													src="@/static/bigStage/icon/official.png" mode="widthFix"
													class="w-[60rpx] mr-[8rpx]"></image>
												<navigator v-else :url="`/pages/bigStage/homepage?Uid=${comment.Uid}`"
													hover-class="none">
													{{ comment.Nickname || comment.UserAccount}}
												</navigator>
												{{$t('回复')}}
												<image v-if="comment.IsOfficial"
													src="@/static/bigStage/icon/official.png" mode="widthFix"
													class="w-[60rpx] mr-[8rpx]"></image>
												<navigator v-else
													:url="`/pages/bigStage/homepage?Uid=${comment.ReplyUid}`"
													hover-class="none">
													{{ comment.ReplyNickname || comment.ReplyUserAccount}}
												</navigator>：
											</view>
											<view class="flex-1"
												:class="comment.IsOfficial?'text-[red]':'text-[#4a4b4e]'"
												@click.stop="piniaUserStore.user.Id === comment.Uid ? dtplsc(comment.Id): handleReplyToComment(index, comment)">
												{{ comment.Content || '' }}
											</view>
										</view>

									</template>
								</view>


								<view v-if="item.CommentList.length >= item.commentShowCount && !item.isShowAllComments"
									class="show-more-btn" @click="showAllComments(item, index)"
									style="margin: 0 auto;  color: #69709f; font-size: 26rpx; ">
									{{$t('查看更多回复')}}
								</view>
							</view>
						</view>

					</view>
				</view>


				<DawutaiDashang v-if="activeCommentds === index" :reply-to="replyToComment" @guanbi="quxiaopls"
					@submit="fanuhsg(index, $event)">

				</DawutaiDashang>
				<!-- 评论输入框 -->
				<comment-input class="pinglun" v-if="activeCommentIndex === index"
					@submit="submitComment(index, $event)" @cancel="quxiaopl"
					:reply-to="replyToComment"></comment-input>
			</view>


			<!-- 加载更多提示 -->
			<view class="flex f-cc h-[100rpx] text-[#999]" style="text-align: center;font-size: 24rpx;">
				<view v-if="loadMore" class="flex f-cc">
					<uni-icons type="spinner-cycle" size="20" color="#999"></uni-icons>
					<text class="ml-[8rpx]">{{$t('加载中')}}...</text>
				</view>
				<text v-if="!hasMore">{{ $t('没有更多了') }}</text>
			</view>

			<!-- 空白遮罩（点击关闭菜单） -->
			<view class="mask" v-if="activeMenuIndex !== -1" @click="closeMenu"></view>
			<view class="mask" v-if="activeCommentIndex !== -1" @click="pinglun"></view>

			<uni-popup ref="dialogRef">
				<view class="containerf">
					<!-- 标题 -->
					<view style=" display: flex; align-items: center;">
						<view class="title" style="width: 90%;"></view>

						<view style="width: 10%;" @click="onConfirmClickgb">
							<uni-icons type="closeempty" size="30"></uni-icons>
						</view>
					</view>

					<!-- 密码输入框 -->

					<view style="padding-bottom: 100rpx;padding-top: 100rpx;">

						<view class="key confirm" v-if="fengmian.length==0" style="background-color: ;"
							@click="chooseImage">
							{{$t('更换封面')}}
						</view>
						<view v-else style="height: 200rpx; width: 200rpx; margin: 0 auto;">
							<image :src="fengmian[0]" mode="aspectFill" class="w-[100%] h-[100%]"
								@click="previewImage(index)">
							</image>
						</view>
					</view>
				</view>
			</uni-popup>
			<!-- </view> -->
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

  .nav-bar {
    width: 100%;
    padding: 20rpx 35rpx 20rpx 30rpx;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 99;
    // transition: all 0.3s;
    /* #ifdef APP-PLUS */
    padding-top: var(--status-bar-height);

    /* #endif */
    .text {
      opacity: 0;
    }

    &.scroll {
      background-color: #f3f4fa;

      .text {
        opacity: 1;
      }
    }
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

	.pinglun {
		background-color: #f4f4f4;
		position: fixed;
		bottom: 0px;
		z-index: 111;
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


	.weidu {
		margin: 10rpx auto;
		background-color: #343434;
		border-radius: 10rpx;
		display: flex;
		padding: 12rpx 20rpx;
		align-items: center;
	}

	.tuibao {
		background-color: #F0F0F0;
		height: 50rpx;
		width: 50rpx;
		border-radius: 10rpx;
		margin-right: 30rpx;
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

	.unss {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}


	// 加载更多样式
	.load-more-container {
		&.clickable {
			color: #007aff;
			cursor: pointer;
		}
	}

	// 滚动容器样式
	.scroll-container {
		height: 100%;
		/* 推荐用vh，确保在各种设备上占满屏幕高度 */
		// 确保滚动容器占据正确的高度
		box-sizing: border-box;
		background: #fff;
	}

	.confirm {
		background-color: #705CFF;
		border-radius: 10rpx;
		width: 90%;
		margin: 0 auto;
		color: #fff;
	}

	.containerf {
		background-color: #fff;
		/* display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		min-height: 100vh;

		padding-top: 80rpx; */
	}

	.key {
		/* width: 120rpx; */
		height: 100rpx;
		/* border-radius: 50%; */
		display: flex;
		align-items: center;
		justify-content: center;
		/* margin: 0 15rpx; */
		font-size: 36rpx;
		font-weight: 500;
		/* box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1); */
	}
</style>
