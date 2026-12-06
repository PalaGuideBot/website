import { type InferPageProps } from '@adonisjs/inertia/types'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useMemo, useState } from 'react'

import type ApiKeyController from '#staff/controllers/api_key_controller'
import { StaffLayout } from '~/components/layouts/staff'
import { Page } from '~/components/page'
import { apiKeyStatusLabels } from '~/components/shared/api_key_status_badge'
import { Head } from '~/components/shared/head'
import { Card, CardContent } from '~/components/ui/card'
import { DataTablePagination } from '~/components/ui/data_table/data_table_pagination'
import { DataTablePerPage } from '~/components/ui/data_table/data_table_per_page'
import { Input } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import type { ApiKey } from './api_key_dialogs'
import { getColumns } from './columns'

type ApiKeyIndexPageProps = InferPageProps<ApiKeyController, 'index'>

export default function ApiKeyIndexPage(props: ApiKeyIndexPageProps) {
  const { apiKeys, scopes } = props

  const columns = useMemo(() => getColumns(scopes), [scopes])
  const pendingCount = apiKeys.filter((apiKey: ApiKey) => apiKey.status === 'pending').length

  const [globalFilter, setGlobalFilter] = useState('')
  const [status, setStatus] = useState<string>(pendingCount > 0 ? 'pending' : 'all')
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const table = useReactTable({
    data: apiKeys,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: {
      globalFilter,
      pagination,
      columnFilters: [{ id: 'status', value: status }],
    },
  })

  return (
    <>
      <Head title="Clés API" />
      <StaffLayout>
        <Page className="mx-0 max-w-none">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              value={globalFilter}
              placeholder="Recherche (projet, utilisateur, Discord ID)..."
              className="w-auto col-span-1 md:col-span-3"
              onChange={(event) => setGlobalFilter(String(event.target.value))}
            />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(apiKeyStatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                    {value === 'pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Card className="p-0">
            <CardContent className="p-0">
              <Table className="text-nowrap">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center">
                        Aucune clé.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="flex items-center justify-between gap-8">
            <DataTablePerPage table={table} />
            <DataTablePagination table={table} />
          </div>
        </Page>
      </StaffLayout>
    </>
  )
}
