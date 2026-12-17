import { uapi as api } from "./axios/index";

// 主页消息
export async function agentInfo() {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_info",
    })
  ).data as ReqData<OAgentInfo>;
}

// 推广订单列表
export async function agentOrder(data: IAgentOrderList) {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_order_list",
      data,
    })
  ).data as ReqPageData1<OAgentOrderList>;
}

// 代理结算确认
export async function agentSettleConfirm(Id: number) {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_settle_confirm",
      data: { Id },
    })
  ).data as ReqPageData1<OAgentOrderList>;
}

// 代理结算详情
export async function agentSettledDetail(Id: number) {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_settle_detail",
      data: { Id },
    })
  ).data as ReqPageData1<OAgentSettledDetail>;
}

// 代理结算列表
export async function agentSettleList(data: IAgentSettleList) {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_settle_list",
      data,
    })
  ).data as ReqPageData1<OAgentSettleList>;
}

// 代理下线列表
export async function agentSettleUser(data: IAgentSettleUser) {
  return (
    await api({
      method: "POST",
      url: "/v1/agent_user_list",
      data,
    })
  ).data as ReqPageData1<OAgentSettleUser>;
}

// export async function agentUer(id: number) {
//   return (await api({'/v1/agent_uer_list'}, { id })).data as ReqData<OAgentUer>;
// }
