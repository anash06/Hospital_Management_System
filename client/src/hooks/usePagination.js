import { useState } from 'react'

const usePagination = (initialLimit = 10) => {
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = initialLimit

  const updatePagination = (data) => {
    if (data.pages !== undefined) setTotalPages(data.pages)
    if (data.total !== undefined) setTotal(data.total)
  }

  const resetPage = () => setPage(1)

  return { page, setPage, totalPages, total, limit, updatePagination, resetPage }
}

export default usePagination
