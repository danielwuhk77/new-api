import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { SectionPageLayout } from '@/components/layout'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { getUserModelMatrix } from './api'
import type { ModelMatrixEntry } from './types'

function DirectBadge() {
  const { t } = useTranslation()
  return (
    <span className='inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400'>
      {t('Direct (Official)')}
    </span>
  )
}

function PoolBadge() {
  const { t } = useTranslation()
  return (
    <span className='inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'>
      {t('Relay Pool')}
    </span>
  )
}

function ModelRow({ entry }: { entry: ModelMatrixEntry }) {
  return (
    <tr className='border-b transition-colors hover:bg-muted/50'>
      <td className='py-3 pl-4 pr-3 font-mono text-sm'>{entry.model_name}</td>
      <td className='px-3 py-3'>
        {entry.channel_types.includes('direct') ? <DirectBadge /> : null}
      </td>
      <td className='px-3 py-3'>
        {entry.channel_types.includes('pool') ? <PoolBadge /> : null}
      </td>
    </tr>
  )
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <tr key={i} className='border-b'>
          <td className='py-3 pl-4 pr-3'>
            <Skeleton className='h-4 w-48' />
          </td>
          <td className='px-3 py-3'>
            <Skeleton className='h-5 w-24' />
          </td>
          <td className='px-3 py-3'>
            <Skeleton className='h-5 w-20' />
          </td>
        </tr>
      ))}
    </>
  )
}

export function ModelMatrix() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['user-model-matrix'],
    queryFn: getUserModelMatrix,
    staleTime: 60_000,
  })

  const entries = data?.data ?? []
  const filtered = search.trim()
    ? entries.filter((e) =>
        e.model_name.toLowerCase().includes(search.toLowerCase())
      )
    : entries

  const sorted = [...filtered].sort((a, b) =>
    a.model_name.localeCompare(b.model_name)
  )

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Model Matrix')}</SectionPageLayout.Title>
      <SectionPageLayout.Description>
        {t('Browse available models and their channel types')}
      </SectionPageLayout.Description>
      <SectionPageLayout.Content>
        <div className='mb-4 flex items-center gap-2'>
          <div className='relative flex-1 max-w-sm'>
            <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
            <Input
              placeholder={t('Search models...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='pl-8'
            />
          </div>
          <span className='text-sm text-muted-foreground'>
            {isLoading ? '—' : t('{{count}} models', { count: sorted.length })}
          </span>
        </div>

        <div className='rounded-md border'>
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b bg-muted/50'>
                <th className='py-3 pl-4 pr-3 text-left font-medium text-muted-foreground'>
                  {t('Model')}
                </th>
                <th className='px-3 py-3 text-left font-medium text-muted-foreground'>
                  {t('Direct (Official)')}
                </th>
                <th className='px-3 py-3 text-left font-medium text-muted-foreground'>
                  {t('Relay Pool')}
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton />
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className='py-8 text-center text-sm text-muted-foreground'
                  >
                    {search
                      ? t('No models match your search')
                      : t('No models available')}
                  </td>
                </tr>
              ) : (
                sorted.map((entry) => (
                  <ModelRow key={entry.model_name} entry={entry} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
