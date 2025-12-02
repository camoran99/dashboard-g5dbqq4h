import type { ApiResponse, FilterParams } from '../types/api'

const API_BASE_URL = 'https://microservicios.telconet.ec/coreUtility/api/operation/dynamic/consultaReporteTareasTelcosTN'

export const fetchTasksData = async (
  params: FilterParams = {},
  page: number = 1,
  size: number = 10000
): Promise<ApiResponse> => {
  const queryParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      queryParams.append(key, value)
    }
  })

  const url = `${API_BASE_URL}${queryParams.toString() ? '?' + queryParams.toString() : ''}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'page': page.toString(),
      'size': size.toString(),
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Error al consultar la API: ${response.status}`)
  }

  return response.json()
}
