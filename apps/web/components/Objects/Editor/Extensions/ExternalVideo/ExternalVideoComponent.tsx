import React from 'react'
import { NodeViewWrapper } from '@tiptap/react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Edit2,
  Loader2,
  Save,
  Trash,
  Upload,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

import { useCourse } from '@components/Contexts/CourseContext'
import { useEditorProvider } from '@components/Contexts/Editor/EditorContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import Modal from '@components/Objects/StyledElements/Modal/Modal'
import { Button } from '@components/ui/button'
import { Checkbox } from '@components/ui/checkbox'
import { Input } from '@components/ui/input'
import { Label } from '@components/ui/label'
import { constructAcceptValue } from '@/lib/constants'
import { uploadNewImageFile } from '@services/blocks/Image/images'
import { getActivityBlockMediaDirectory } from '@services/media/media'
import { safeExternalUrl } from '@services/security/url'

const SUPPORTED_FILES = constructAcceptValue(['jpg', 'png', 'webp', 'gif'])

const ALIGNMENTS = [
  { value: 'left', icon: AlignLeft },
  { value: 'center', icon: AlignCenter },
  { value: 'right', icon: AlignRight },
] as const

function ExternalVideoComponent(props: any) {
  const { t } = useTranslation()
  const org = useOrg() as any
  const course = useCourse() as any
  const editorContext = useEditorProvider() as any
  const session = useLHSession() as any
  const accessToken = session?.data?.tokens?.access_token
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const isEditable = editorContext?.isEditable ?? true
  const isConfigured = Boolean(props.node.attrs.url && props.node.attrs.blockObject)

  const [modalOpen, setModalOpen] = React.useState(!isConfigured)
  const [inputUrl, setInputUrl] = React.useState(props.node.attrs.url || '')
  const [inputTitle, setInputTitle] = React.useState(props.node.attrs.title || '')
  const [inputButtonLabel, setInputButtonLabel] = React.useState(
    props.node.attrs.buttonLabel || ''
  )
  const [showButton, setShowButton] = React.useState(
    props.node.attrs.showButton !== false
  )
  const [alignment, setAlignment] = React.useState(
    props.node.attrs.alignment || 'left'
  )
  const [blockObject, setBlockObject] = React.useState(
    props.node.attrs.blockObject
  )
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const [submitted, setSubmitted] = React.useState(false)

  const activityUuid =
    blockObject?.content?.activity_uuid ||
    props.extension.options.activity?.activity_uuid
  const orgUuid =
    org?.org_uuid ||
    props.extension.options.orgUuid
  const courseUuid =
    course?.courseStructure?.course_uuid ||
    course?.course_uuid ||
    props.extension.options.courseUuid
  const fileId = blockObject?.content
    ? `${blockObject.content.file_id}.${blockObject.content.file_format}`
    : null
  const coverUrl =
    blockObject && orgUuid && courseUuid && activityUuid && fileId
      ? getActivityBlockMediaDirectory(
          orgUuid,
          courseUuid,
          activityUuid,
          blockObject.block_uuid,
          fileId,
          'imageBlock'
        )
      : null

  const safeUrl = safeExternalUrl(props.node.attrs.url)
  const validInputUrl = safeExternalUrl(inputUrl)
  const hasUrlError = submitted
    ? !validInputUrl
    : Boolean(inputUrl.trim() && !validInputUrl)
  const hasCoverError = submitted && !blockObject

  const alignClass =
    alignment === 'center'
      ? 'justify-center'
      : alignment === 'right'
        ? 'justify-end'
        : 'justify-start'

  const resetForm = React.useCallback(() => {
    setInputUrl(props.node.attrs.url || '')
    setInputTitle(props.node.attrs.title || '')
    setInputButtonLabel(props.node.attrs.buttonLabel || '')
    setShowButton(props.node.attrs.showButton !== false)
    setAlignment(props.node.attrs.alignment || 'left')
    setBlockObject(props.node.attrs.blockObject)
    setUploadError(null)
    setSubmitted(false)
  }, [props.node.attrs])

  const closeWithoutSaving = () => {
    resetForm()
    setModalOpen(false)
    if (!isConfigured) {
      props.deleteNode?.()
    }
  }

  const handleModalChange = (open: boolean) => {
    if (open) {
      setModalOpen(true)
      return
    }
    closeWithoutSaving()
  }

  const handleEdit = () => {
    resetForm()
    setModalOpen(true)
  }

  const handleUpload = async (file: File) => {
    if (!accessToken || !props.extension.options.activity?.activity_uuid) {
      const message = t('editor.blocks.external_video_block.upload_unavailable')
      setUploadError(message)
      toast.error(message)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setUploadError(t('editor.blocks.external_video_block.unsupported_format'))
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      return
    }

    setUploading(true)
    setUploadError(null)
    try {
      const object = await uploadNewImageFile(
        file,
        props.extension.options.activity.activity_uuid,
        accessToken
      )
      setBlockObject(object)
    } catch (error: any) {
      const message =
        error?.message || t('editor.blocks.external_video_block.upload_failed')
      setUploadError(message)
      toast.error(message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      void handleUpload(file)
    }
  }

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (!validInputUrl || !blockObject) return

    props.updateAttributes({
      url: validInputUrl,
      title: inputTitle.trim() || null,
      blockObject,
      alignment,
      buttonLabel: inputButtonLabel.trim() || null,
      showButton,
    })
    setSubmitted(false)
    setModalOpen(false)
  }

  const handleCardAlignmentChange = (value: string) => {
    setAlignment(value)
    props.updateAttributes({ alignment: value })
  }

  if (!isEditable && (!coverUrl || !safeUrl)) {
    return null
  }

  return (
    <NodeViewWrapper className="external-video-block relative w-full">
      {isEditable && (
        <Modal
          isDialogOpen={modalOpen}
          onOpenChange={handleModalChange}
          dialogTitle={t('editor.blocks.external_video_block.edit_card')}
          dialogDescription={t(
            'editor.blocks.external_video_block.edit_card_description'
          )}
          minWidth="sm"
          dialogContent={
            <form className="space-y-6" onSubmit={handleSave}>
              <div className="space-y-2">
                <Label htmlFor="external-video-url">
                  {t('editor.blocks.external_video_block.video_url')}
                </Label>
                <Input
                  id="external-video-url"
                  type="url"
                  inputMode="url"
                  value={inputUrl}
                  onChange={(event) => setInputUrl(event.target.value)}
                  placeholder={t(
                    'editor.blocks.external_video_block.video_url_placeholder'
                  )}
                  aria-invalid={hasUrlError}
                  autoFocus
                />
                {hasUrlError && (
                  <p className="text-xs text-red-600">
                    {t('editor.blocks.external_video_block.invalid_url')}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="external-video-title">
                  {t('editor.blocks.external_video_block.title')}
                </Label>
                <Input
                  id="external-video-title"
                  value={inputTitle}
                  onChange={(event) => setInputTitle(event.target.value)}
                  placeholder={t(
                    'editor.blocks.external_video_block.title_placeholder'
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>{t('editor.blocks.external_video_block.cover')}</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={SUPPORTED_FILES}
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className={`flex min-h-36 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-neutral-50 transition-colors ${
                    hasCoverError || uploadError
                      ? 'border-red-300'
                      : 'border-neutral-200 hover:border-neutral-400'
                  } disabled:cursor-wait disabled:opacity-70`}
                >
                  {uploading ? (
                    <span className="flex items-center gap-2 text-sm text-neutral-600">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {t('editor.blocks.external_video_block.uploading_cover')}
                    </span>
                  ) : coverUrl ? (
                    <span className="relative block aspect-video w-full">
                      <img
                        src={coverUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-black/65 px-3 py-2 text-sm font-medium text-white">
                        {t('editor.blocks.external_video_block.replace_cover')}
                      </span>
                    </span>
                  ) : (
                    <span className="flex flex-col items-center gap-2 px-4 py-6">
                      <Upload className="h-6 w-6 text-neutral-400" />
                      <span className="text-sm font-medium text-neutral-700">
                        {t('editor.blocks.external_video_block.upload_cover')}
                      </span>
                      <span className="text-xs text-neutral-500">
                        {t('editor.blocks.external_video_block.cover_formats')}
                      </span>
                    </span>
                  )}
                </button>
                {hasCoverError && (
                  <p className="text-xs text-red-600">
                    {t('editor.blocks.external_video_block.cover_required')}
                  </p>
                )}
                {uploadError && (
                  <p className="text-xs text-red-600">{uploadError}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label>
                  {t('editor.blocks.external_video_block.button_options')}
                </Label>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="external-video-show-button"
                    checked={showButton}
                    onCheckedChange={(checked) => setShowButton(Boolean(checked))}
                  />
                  <Label
                    htmlFor="external-video-show-button"
                    className="text-sm font-normal"
                  >
                    {t('editor.blocks.external_video_block.show_button')}
                  </Label>
                </div>
                {showButton && (
                  <div className="space-y-2">
                    <Label htmlFor="external-video-button-label">
                      {t('editor.blocks.external_video_block.button_label')}
                    </Label>
                    <Input
                      id="external-video-button-label"
                      value={inputButtonLabel}
                      onChange={(event) =>
                        setInputButtonLabel(event.target.value)
                      }
                      placeholder={t(
                        'editor.blocks.external_video_block.open_video'
                      )}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Label>
                  {t('editor.blocks.external_video_block.alignment')}
                </Label>
                <div className="flex gap-2">
                  {ALIGNMENTS.map(({ value, icon: Icon }) => (
                    <Button
                      key={value}
                      type="button"
                      variant={alignment === value ? 'default' : 'outline'}
                      size="sm"
                      aria-pressed={alignment === value}
                      aria-label={t(`editor.blocks.common.align_${value}`)}
                      onClick={() => setAlignment(value)}
                    >
                      <Icon size={16} />
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={closeWithoutSaving}>
                  <X size={16} />
                  {t('editor.blocks.common.cancel')}
                </Button>
                <Button type="submit" disabled={uploading}>
                  <Save size={16} />
                  {t('editor.blocks.common.save')}
                </Button>
              </div>
            </form>
          }
        />
      )}

      {coverUrl && safeUrl && (
        <div className={`flex w-full ${alignClass}`}>
          <article className="relative my-2 w-full min-w-0 max-w-[560px] overflow-visible rounded-xl bg-white nice-shadow">
            {isEditable && (
              <div className="absolute -right-3 -top-3 z-20 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleEdit}
                  title={t('editor.blocks.external_video_block.edit')}
                  className="flex items-center justify-center rounded-md border border-yellow-200 bg-yellow-50 p-1.5 text-yellow-700 shadow-md hover:bg-yellow-100"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => props.deleteNode?.()}
                  title={t('editor.blocks.external_video_block.delete')}
                  className="flex items-center justify-center rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 shadow-md hover:bg-red-100"
                >
                  <Trash size={16} />
                </button>
              </div>
            )}

            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-video overflow-hidden rounded-t-xl"
              aria-label={
                props.node.attrs.title ||
                t('editor.blocks.external_video_block.open_video')
              }
            >
              <img
                src={coverUrl}
                alt={props.node.attrs.title || ''}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
              />
            </a>

            {(props.node.attrs.title || props.node.attrs.showButton !== false) && (
              <div className="space-y-4 p-5">
                {props.node.attrs.title && (
                  <h3 className="text-lg font-semibold leading-tight text-neutral-900">
                    {props.node.attrs.title}
                  </h3>
                )}
                {props.node.attrs.showButton !== false && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full rounded-xl bg-black px-4 py-2.5 text-center text-base font-semibold text-white no-underline transition-colors hover:bg-neutral-800 hover:text-white"
                  >
                    {props.node.attrs.buttonLabel ||
                      t('editor.blocks.external_video_block.open_video')}
                  </a>
                )}
              </div>
            )}

            {isEditable && (
              <div className="flex items-center justify-center gap-1 border-t border-neutral-100 px-4 py-3">
                <span className="mr-1 text-xs text-neutral-500">
                  {t('editor.blocks.external_video_block.align')}:
                </span>
                {ALIGNMENTS.map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={alignment === value}
                    aria-label={t(`editor.blocks.common.align_${value}`)}
                    onClick={() => handleCardAlignmentChange(value)}
                    className={`flex items-center justify-center rounded-full border p-1.5 transition-colors ${
                      alignment === value
                        ? 'border-neutral-600 bg-neutral-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            )}
          </article>
        </div>
      )}
    </NodeViewWrapper>
  )
}

export default ExternalVideoComponent
