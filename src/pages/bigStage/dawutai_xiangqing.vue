<script setup lang="ts">
	import { onMounted, ref, reactive, computed, nextTick, onUnmounted } from 'vue';
	import { onLoad, onShow } from '@dcloudio/uni-app';
	import { useUser, useConfig } from '@/store';
	import { goReplace, goRoute } from '@/utils/route';
	import { getImgUrl } from '@/utils/staticimg';
	import { imgSrc } from '@/api/axios';
	import { getStageMaterialApi } from '@/api/bigStage'
	import { daogtailieb, getCurrencyDetail, guanfdongtdianzan, guanfdongpnglum, guanfdongtiajiapl, guanfdongtiajiapl_huifu, shagnchu } from '@/api/dawutai_xiangq';
	import { pinglunjiaz, pinglunshanchu, dongtaidashang } from '@/api/dawutai';
	import { t } from '@/i18n';
	// import ActionMenu from './components/ActionMenu.vue'
	import CommentInput from './components/CommentInput.vue'
	import ActionMenu from './components/ActionMenu_dashang.vue'
	import DawutaiDashang from './dawutai_dashang'
	import { getYbBalance, getYbFlow, interestTranOut, getUserInfo } from '@/api/user';

	const mConfig = useConfig();

	// import ActionMenu from './components/ActionMenu_dashang.vue'
	// import CommentInput from './components/CommentInput.vue'
	// import DawutaiDashang from './dawutai_dashang'

	const userStore = useUser();
	// 状态管理
	const userStoref = useUser();
	const activeMenuIndex = ref(-1); // 当前激活的菜单索引（-1表示关闭）
	const activeCommentIndex = ref(-1); // 当前激活的评论框索引
	const activeCommentds = ref(-1); // 当前激活的打赏
	const menuStyle = ref({ top: '0px', left: '0px' }); // 菜单定位样式
	const bonus = ref(100);
	const Idx = ref(1);
	const Size = ref(10);
	const StageDynamicId = ref();
	const dynamicBgUrl = ref(null); // 示例网络图片
	const clientHeight = ref(0); // 可视区域高度（需提前获取）
	const totalCount = ref(0); // 总条数
	const showCount = ref(10); // 默认显示条
	const dahsngsdeid = ref();

	const visibleList = computed(() => {
		// 生成要显示的索引范围（0 到 showCount-1）
		return Array.from({ length: showCount.value }, (_, i) => i);
	});

	// 点击展示更多：显示全部
	const showAll = () => {
		showCount.value = totalCount.value; // 将显示数量设为总条数
	};

	const loading = ref(false);
	const momentsList = ref([]);
	const loadMore = ref(false)
	const hasMore = ref(true); // 是否还有更多数据
	const NickName_nc = ref(); // 是否正在加载更多
	const NickName_ID = ref()

	// 定义ICurrencyData接口
	interface ICurrencyData {
		[key : string] : any;
	}
	const configData = ref({} as ICurrencyData);

	// 模拟数据生成函数

	const showAllCommentsfs = async (id) => {
		try {
			console.log('请求评论数据，ID:', id);

			// 确保返回一个Promise
			const res = await pinglunjiaz({
				Idx: 1,
				Size: 20,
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
	// 加载数据


	const loadData = async (page = 1, isLoadMore = false) => {
		Idx.value > 1 && (loadMore.value = true)
		try {
			const res = await daogtailieb({
				Idx: Idx.value,
				Size: Size.value,
				StageDynamicId: StageDynamicId.value
			});

			if (res.data && res.data.Rows) {
				// 先获取所有动态数据
				const dynamics = res.data.Rows;

				// 为每个动态加载评论
				const transformedDataPromises = dynamics.map(async (moment) => {
					try {
						// 异步加载评论
						const comments = await showAllCommentsfs(moment.Id);


						return {
							...moment,
							UserLikeAs: moment.UserLikeAs || [],
							CommentList: comments, // 这里是已经加载的评论数组
							commentShowCount: 10,
							isShowAllComments: false,
							loadingComments: false,// 添加加载状态
							dongtpjfy: 1
						};
					} catch (error) {
						console.error(`加载动态 ${moment.Id} 的评论失败:`, error);
						return {
							...moment,
							UserLikeAs: moment.UserLikeAs || [],
							CommentList: [], // 出错时返回空数组
							commentShowCount: 0,
							isShowAllComments: true, // 标记为已加载全部（实际是加载失败）
							loadingComments: false
						};
					}
				});

				// 等待所有评论加载完成
				const transformedData = await Promise.all(transformedDataPromises);

				console.log('转换后的数据:', transformedData);

				if (isLoadMore) {
					momentsList.value = [...momentsList.value, ...transformedData];
				} else {
					momentsList.value = transformedData;
				}


				totalCount.value = res.data.Total || 0;
				hasMore.value = momentsList.value.length < totalCount.value;


			}
		} catch (error) {
			console.error('加载数据失败:', error);
		} finally {
			loadMore.value = false
		}
	};

	onLoad((query) => {
		// query是路由参数对象（{ id: '1001', name: '示例商品' }）
		const isLogin = computed(() => !!userStoref.user.Id);


		console.log(userStoref, 'userStoref')
		console.log(isLogin, 'isLogin')
		console.log(userStoref.Head, ' userStore.Head')
		console.log('onLoad获取参数：', query);
		StageDynamicId.value = Number(query.dynamicId)
		nichengxinx()
		getStageMaterial()
	});
	const nichengxinx = () => {
		getUserInfo().then((res) => {
			console.log(res.data, 'data999')
			// Head.value = res.data.Head
			NickName_nc.value = res.data.NickName
			NickName_ID.value = res.data.Id
			// detailData.value = res.data.Id
			// if (res.data) {
			//   detailData.value = res.data;
			// }
		});
	};
	onMounted(() => {
		// 首次加载数据
		loadData();

		// 添加滚动事件监听
		const scrollContainer = document.querySelector('.scroll-container');
		if (scrollContainer) {
			scrollContainer.addEventListener('scroll', handleScroll);
		}
	});

	// 滚动事件处理函数
	const handleScroll = () => {
		const scrollContainer = document.querySelector('.scroll-container');
		if (!scrollContainer || loading.value || !hasMore.value) return;

		const { scrollTop, clientHeight, scrollHeight } = scrollContainer;
		console.log('..................')
		// 滚动到底部附近（距离底部100px内）
		if (scrollTop + clientHeight >= scrollHeight - 100) {
			// 加载下一页
			loadData(Idx.value + 1, true);
			Idx.value += 1;
		}
	};

	// 处理加载失败重试
	const retryLoad = () => {
		if (hasMore.value) {
			loadData(Idx.value, true);
		}
	};
	const shancs = (id) => {
		uni.showModal({
			title: t('提示'),
			content: t('确定删除？'),
			success: async (res) => {
				if (res.confirm) {
					shagnchu({ StageDynamicId: id, }).then((res) => {
						console.log(res, 'res')
						if (res.status.Code === "ES_1000") {
							uni.showToast({ title: t('删除成功'), icon: 'none' })
							uni.$emit('refreshPage', true);

							// 1. 获取页面栈
							const pages = getCurrentPages();
							// 校验页面栈长度（至少2页才有上一页）
							if (pages.length < 2) {
								return uni.showToast({ title: '无上一页', icon: 'none' });
							}
							// 2. 获取上一页实例
							const prevPage = pages[pages.length - 2];
							console.log(prevPage.$vm.delItem)
							// 3. Vue3 中必须通过 $vm 访问暴露的方法/变量
							if (prevPage.$vm && typeof prevPage.$vm.delItem === 'function') {
								// 调用上一页方法并传参
								prevPage.$vm.delItem({
									id
								});
							}
							// 4. 返回上一页
							uni.navigateBack({ delta: 1 });

						}
					}).finally(() => {
						loading.value = false;
					});


				}
			}
		})

	};

	onUnmounted(() => {
		// 移除滚动事件监听
		const scrollContainer = document.querySelector('.scroll-container');
		if (scrollContainer) {
			scrollContainer.removeEventListener('scroll', handleScroll);

		}
	});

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
		// 获取当前按钮的选择器（通过 data-index 定位）
		const selector = `.dianjsf[data-index="${index}"]`;
		dahsngsdeid.value = Id
		// 使用 UniApp 的选择器 API 获取元素位置
		uni.createSelectorQuery()
			.select(selector)
			.boundingClientRect(data => {
				if (data) {
					// 计算菜单位置（基于按钮位置）
					menuStyle.value = {
						top: `-10rpx`, // 按钮下方 5px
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
			let currentUser = piniaUserStore.user.NickName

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

			// 确保 UserLikeAs 是数组
			if (!Array.isArray(target.UserLikeAs)) {
				target.UserLikeAs = [];
			}

			console.log('当前点赞状态:', item, '动态ID:', target.Id)
			console.log('当前用户:', currentUser)
			console.log('点赞列表:', target.UserLikeAs)

			// 立即更新UI状态（乐观更新）
			if (item) {
				// 取消点赞 - 修复：确保从点赞列表中移除当前用户
				const likeIndex = target.UserLikeAs.indexOf(currentUser);
				console.log('取消点赞，用户索引:', likeIndex)
				if (likeIndex > -1) {
					// 创建新数组而不是修改原数组，确保响应式更新
					target.UserLikeAs = target.UserLikeAs.filter(user => user !== currentUser);
					console.log('取消点赞后列表:', target.UserLikeAs)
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
	// const showAllComments = (moment : any) => {
	// 	moment.isShowAllComments = true; // 标记为显示全部
	// 	moment.commentShowCount = moment.CommentList.length; // 显示数量设为评论总数
	// };

	// 计算当前动态需要显示的评论（根据自身状态）
	const getVisibleComments = (moment : any) => {
		// 确保CommentList是数组
		if (!Array.isArray(moment.CommentList)) {
			return [];
		}
		return moment.CommentList.slice(0, moment.commentShowCount);
	};

	// 格式化点赞用户显示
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



	function goBack() {
		uni.navigateBack()
	}

	const pinglun = () => {
		activeCommentIndex.value = -1; // 关闭评论框pinglun

		replyToComment.value = null
	}
	const getClientHeight = () => {
		return new Promise(resolve => {
			nextTick(() => {
				uni.createSelectorQuery().in(this)
					.select('.scroll-container')
					.boundingClientRect(data => {
						if (data) {
							clientHeight.value = data.height; // 赋值给可视区域高度
							console.log('可视区域高度：', clientHeight.value);
						}
						resolve(true);
					})
					.exec();
			});
		});
	};
	// 监听滚动事件
	const onScroll = (e : any) => {
		getClientHeight();
		const { scrollTop, scrollHeight, } = e.detail;
		// 如果e.detail不存在，说明事件绑定错误或容器无法滚动
		if (!e.detail) {
			console.error("未获取到滚动详情，可能是容器无法滚动");
			return;
		}
		console.log(scrollHeight - scrollTop, '已滚动到底部');
		// console.log(clientHeight.value ,'已滚动到底部');
		if (scrollHeight - scrollTop <= 1000) {
			console.log('已滚动到底部', Idx.value += 1);
			// loadData();
			loadData(Idx.value + 1, true);
			// Idx.value += 1;
		}
		//   const { scrollTop, scrollHeight, clientHeight } = e.detail;

		//   // 计算滚动到底部的阈值（距离底部50rpx时触发加载）
		//   const bottomDistance = 50;
		// console.log(e.detail)
		// console.log(scrollTop )
		// console.log(clientHeight )
		// console.log( bottomDistance)
		//   // 当滚动到接近底部，且不在加载中，且还有更多数据时，加载下一页
		//   if (
		//     scrollHeight - scrollTop - clientHeight <= bottomDistance &&
		//     !isLoading.value &&
		//     !noMore.value
		//   ) {
		//     loadData();
		//   }
	};
	const getImageStatic = (src : string) => {
		if (!src || src.indexOf('.') === -1) {
      if(src!=''){
        return getImgUrl(`@/static/lottery/me/head/${src || 0}.png`);
      }else{
        return getImgUrl(`@/static/lottery/me/head/0.jpg`);
      }

		} else {
			return imgSrc(src)
		}
	}
	const previewImgRes = ref(null);
	const previewImage = (index : number, data) => {
		previewImgRes.value?.show({
			index,
			list: data
		})
	};
	const getAvatarImage = (item) => {
		// console.log('=== 头像图片处理开始 ===')
		// console.log('item:', item)
		// console.log('item.Head:', item?.Head)
		// console.log('item.Head类型:', typeof item?.Head)

		// 检查是否有值
		if (!item?.Head) {
			console.log()
			console.log('情况1: Head为空或不存在在，使用默认头像')
			return '@/static/electric_purple/nic.png';
		}

		// 检查是否是数字（用于用户存储中的头像）
		if (!isNaN(item.Head) && isFinite(item.Head)) {

			const result = getImageStatic(item.Head);

			return result;
		}

		// 检查是否是自定义头像URL
		if (typeof item.Head === 'string') {
			console.log('情况3: Head是字符串，检查是否为URL')

			// 检查是否是网络图片
			// if (item.Head.startsWith('http://') || item.Head.startsWith('https://')) {
			console.log('情况3a: 网络图片URL')
			const result = imgSrc(item.Head);
			console.log('imgSrc结果:', result)
			return result;
			// }

			// // 检查是否是本地静态图片
			// // if (item.Head.startsWith('/static/')) {
			//   // console.log('情况3b: 本地静态图片')
			//   return '@/static/electric_purple/nic.png';
			// // }
		}

		// 默认情况
		console.log('情况4: 其他情况，使用默认头像')
		return '@/static/electric_purple/nic.png';
	}
	function handleDashang(index) {
		console.log(index, 'index')
		activeCommentds.value = index; // 显示打赏页面
		activeMenuIndex.value = -1; // 关闭菜单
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
			console.log(res)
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

	const PopularImage = ref('')
	function getStageMaterial() {
		getStageMaterialApi().then((res) => {
			if (res.data) {
				PopularImage.value = res.data.PopularImage
			}
		})
	}
</script>

<template>
	<umy-theme class="text-[#000]" barColor="#f3f4fa">
		<nut-notify class-name="BInfoNotify" />
		<view class="nav-bar flex  j-s-e f-a-c p-[26rpx]">
			<uni-icons class="icons" type="left" size="22" color="#464d58 !important" @tap="goBack()"></uni-icons>
			<text class="fz-16 text-[#464d58]">{{$t('详情')}}</text>
			<text class="fz-16 text-[#464d58] opacity-[0]">{{$t('详情')}}</text>
		</view>

		<scroll-view class="scroll-container" scroll-y :scroll-with-animation="false">


			<!-- 动态列表 -->
			<view class="bonusContent" style="color: #000;  " v-for="(item, index) in momentsList" :key="item.id"
				:data-id="item.id">
				<view style="display: flex; padding: 50rpx 30rpx 0 40rpx; ">

					<!-- <image class="tupdax" style="border-radius: 20rpx;" v-if="item?.Head!= ''"
							:src="getAvatarImage(item)" mode="scaleToFill" />
						<image class="tupdax" style="border-radius: 20rpx;" v-if="item.Head==''"
							src="@/static/electric_purple/nic.png" mode="scaleToFill" /> -->
					<navigator :url="`/pages/bigStage/homepage?Uid=${item.Uid}`" hover-class="none">
						<image style="width: 80rpx; height: 80rpx;border-radius: 20rpx;"
							:src="getImageStatic(item.Head)" mode="aspectFill" />
					</navigator>


					<view class="flex-1 pl-[20rpx]">
						<navigator :url="`/pages/bigStage/homepage?Uid=${item.Uid}`" hover-class="none">
							<view style="font-size: 28rpx; font-weight: 500;" class="text-[#5e6a9f] flex f-a-c">
								{{ item.Nickname || item.UserAccount }}
								<image v-if="item.IsPopular && PopularImage" :src="imgSrc(PopularImage)"
									mode="heightFix" class="h-[45rpx] ml-[6rpx]"></image>
							</view>
						</navigator>
						<view style="margin: 20rpx 0;font-size: 26rpx;">
							{{ item.Content || '' }}
						</view>

						<view v-if="item.ImageAs?.length" class="flex flex-wrap mb-[20rpx]"
							:class="item.ImageAs.length === 4?'w-[400rpx]':'w-[100%]'">
							<view class="flex flex-wrap" v-for="(img, imgIndex) in item.ImageAs" :key="imgIndex">
								<template v-if="item.ImageAs.length === 1">
									<image v-if="getResourceType(img) === 'image'"
										@click="previewImage(imgIndex,item.ImageAs)" :src="imgSrc(img)" mode="widthFix"
										style="width: 350rpx;" />
									<view v-else class="bg-[#000]">
										<DomVideoPlayer :src="imgSrc(img)" controls
											style="width: 350rpx; height: 350rpx" />
									</view>
								</template>
								<template v-if="item.ImageAs.length > 1">
									<view style="width: 180rpx; height: 180rpx; padding: 3rpx; ">
										<image class="w-[100%] h-[100%]" @click="previewImage(imgIndex,item.ImageAs)"
											:src="imgSrc(img)" mode="scaleToFill" />
									</view>
								</template>
							</view>
						</view>

						<!-- 时间和操作按钮 -->
						<view class="flex j-s-e f-a-c" style="position: relative;">
							<view class="flex f-a-c">
								<view class="shiina">{{ item.CreatedAt || $t('未知时间') }}</view>

								<view class="" v-if="item.IsDel==true && mConfig.getSys('DEL_DYNAMIC_SWITCH') == 1"
									style="margin-left: 20rpx;" @click="shancs(item.Id)">
									<uni-icons type="trash-filled" size="18" color="#bdbcbc !important" />
								</view>
							</view>
							<view @click.stop="showActionMenu($event, index,item.Id)" :Id="NickName_ID" :Uid="item.Uid"
								:data-index="index" class="dianjsf" style="">
								<view class="daxiao"></view>
								<view class="daxiao"></view>
							</view>
							<action-menu v-if="activeMenuIndex === index" :IsLike="item.IsLike" :Id="NickName_ID"
								:Uid="item.Uid" :IsReward="item.IsReward" :style="menuStyle"
								@like="handleLike(index, item.IsLike)" @comment="handleComment(index)"
								@close="activeMenuIndex = -1" @dashang="handleDashang(index)">
							</action-menu>
						</view>

						<!-- 点赞和评论区域 -->
						<view v-if="item.UserLikeAs?.length ||item.CommentList?.length"
							style=" background-color: #f6f6f6; border-radius: 10rpx; padding: 10rpx;margin-top: 20rpx;">
							<!-- 点赞区域 -->
							<view v-if="item.UserLikeAs?.length" class="flex f-a-c">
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
								:style="{borderTop:item.UserLikeAs?.length? '1px solid #efefef':'0'}">
								<view v-for="(comment, commentIndex) in getVisibleComments(item)"
									:key="comment.id || commentIndex" class="text-feed-secondary"
									style="display: flex; align-items: flex-start; flex-wrap: wrap; margin-bottom: 10rpx;">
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
								<view
									v-if="item.CommentList?.length >= item.commentShowCount && !item.isShowAllComments"
									class="show-more-btn" @click="showAllComments(item, index)"
									style="margin: 0 auto;  color: #69709f; font-size: 26rpx; ">
									{{$t('查看更多回复')}}
								</view>
								<!-- <view v-if="item.CommentList && item.CommentList.length > item.commentShowCount"
							class="show-more-btn" @click="showAllComments(item)"
							style="margin: 0 auto; padding: 10rpx 20rpx; color: #007aff; font-size: 28rpx; text-align: center;">
							展示更多评论
						</view> -->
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
				<!-- <text v-if="!hasMore">{{ $t('没有更多了') }}</text> -->
			</view>




			<!-- 空白遮罩（点击关闭菜单） -->
			<view class="mask" v-if="activeMenuIndex !== -1" @click="closeMenu"></view>
			<view class="mask" v-if="activeCommentIndex !== -1" @click="pinglun"></view>
			<!-- </view> -->
		</scroll-view>
		<umy-previewImg ref="previewImgRes"></umy-previewImg>
	</umy-theme>
</template>

<style lang="scss" scoped>
	.icon-beisus {
		width: 100%;
		height: 400rpx;
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat
	}

	.tupdax {
		width: 100%;
		height: 100%;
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

	.qianmingzi {
		font-size: 30rpx;
		font-weight: normal;
		font-stretch: normal;
		font-style: normal;
		line-height: normal;
		color: #a0adc3;
		text-align: center;
	}

	// 加载更多样式
	.load-more-container {
		&.clickable {
			color: #007aff;
			cursor: pointer;
		}
	}

	.unss {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.pages {
		position: fixed;
		top: 0;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #fff;

		.nav-bar {
			width: 100%;
			padding: 25rpx 30rpx;
			/* #ifdef APP-PLUS */
			padding-top: var(--status-bar-height);
			/* #endif */
			background-color: #f3f4fa;

			.icons {
				position: absolute;
				top: 20rpx;
				left: 30rpx;
				/* #ifdef APP-PLUS */
				top: var(--status-bar-height);
				/* #endif */
			}
		}
	}

	// 滚动容器样式
	.scroll-container {
		width: 100%;
		height: calc(100% - 100rpx);
		/* #ifdef APP-PLUS */
		height: calc(100% - 75rpx - var(--status-bar-height));
		/* #endif */
		// 确保滚动容器占据正确的高度
		box-sizing: border-box;
		background: #fff;
	}

	.pinglun {
		background-color: #f4f4f4;
		position: fixed;
		bottom: 0px;
		z-index: 111;
	}

	.orange .text-\[red\] {
		color: #EF0D0D !important;
	}
</style>
