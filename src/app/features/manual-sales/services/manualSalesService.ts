import axiosInstance from '@/app/config/axiosConfig'
import { API_ENDPOINTS } from '@/app/api/endpoints'
import type {
  OrderResponse,
  ManualSaleClient,
  ManualSaleAddress,
  NewAddressInput,
  ManualSalePayload,
} from '../types'

interface CoreApiResponse<T> {
  statusCode: number
  message: string
  data: T
  timestamp: string
  path: string
}

export const manualSalesService = {
  searchUsers: async (): Promise<ManualSaleClient[]> => {
    const { data } = await axiosInstance.get<
      CoreApiResponse<ManualSaleClient[]>
    >(API_ENDPOINTS.USERS)
    return data.data
  },

  getUserAddresses: async (userId: number): Promise<ManualSaleAddress[]> => {
    const { data } = await axiosInstance.get<
      CoreApiResponse<ManualSaleAddress[]>
    >(`${API_ENDPOINTS.USERS}/${userId}/saved-addresses`)
    return data.data
  },

  createUserAddress: async (
    userId: number,
    payload: NewAddressInput,
  ): Promise<ManualSaleAddress> => {
    const { data } = await axiosInstance.post<
      CoreApiResponse<ManualSaleAddress>
    >(`${API_ENDPOINTS.USERS}/${userId}/saved-addresses`, payload)
    return data.data
  },

  createManualOrder: async (
    payload: ManualSalePayload,
  ): Promise<OrderResponse> => {
    const { data } = await axiosInstance.post<CoreApiResponse<OrderResponse>>(
      `${API_ENDPOINTS.ORDERS}/manual`,
      payload,
    )
    return data.data
  },
}
