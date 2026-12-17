import { uapi as imapi } from "../axios";

export enum StateDrawRed {
  "UNCLAIMED" = 0,
  "ALREADY_RECEIVED" = 1,
  "BECAME_INVALID" = -1,
}

export function isRedPacketList(data: {
  ImRedPacketIdAs: number[];
  GroupId: number;
}) {
  return imapi({
    method: "POST",
    url: "/v2/draw_red_packet_list",
    data,
  });
}

export function openRedPacket(data: {
  ImRedPacketId: number;
  GroupId: number;
}) {
  return imapi({
    method: "POST",
    url: "/v2/draw_red_packet",
    data,
  }) as Promise<{ data: ReqData<OOpenRedPacket> }>;
}

export function redPacketInfo(data: {
  ImRedPacketId: number;
  GroupId: number;
}) {
  return imapi({
    method: "POST",
    url: "/v2/draw_red_packet_info",
    data,
  }) as Promise<{ data: ReqData<ORedPacketInfo> }>;
}

export function redPacketPage(data: {
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  Currency?: string; // `binding:"required"` // 币种
  Page: { Idx: number; Size: number };
}) {
  return imapi({
    method: "POST",
    url: "/v2/draw_red_packet_page",
    data,
  }) as Promise<{
    data: ReqData<ORedPacketPage>;
  }>;
}
export function redPacketList(data: { GroupCode: string }) {
  return imapi({
    method: "POST",
    url: "/v2/can_draw_red_packet_list",
    data,
  }) as Promise<{
    data: ReqData<ORedPacketList[]>;
  }>;
}
