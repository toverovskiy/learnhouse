'use client'

import { getConfig } from '@services/config/config'
import { safeExternalUrl } from '@services/security/url'
import { useTranslation } from 'react-i18next'

function SourceCodeOffer() {
  const { t } = useTranslation()
  const sourceCodeUrl = safeExternalUrl(
    getConfig('NEXT_PUBLIC_LEARNHOUSE_SOURCE_CODE_URL')
  )

  if (!sourceCodeUrl) return null

  return (
    <a
      href={sourceCodeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-3 start-3 z-[9999] rounded-full border border-gray-200 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-gray-500 shadow-sm backdrop-blur transition-colors hover:text-gray-900"
    >
      {t('common.source_code', { defaultValue: 'Source code' })}
    </a>
  )
}

export default SourceCodeOffer
