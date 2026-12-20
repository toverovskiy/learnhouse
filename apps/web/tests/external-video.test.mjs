import { describe, expect, test } from 'bun:test'

import ExternalVideo from '../components/Objects/Editor/Extensions/ExternalVideo/ExternalVideo.ts'
import { getNodeViewComponent } from '../components/Objects/Editor/core/nodeView.ts'
import { safeExternalUrl } from '../services/security/url.ts'

describe('external video block', () => {
  test('provides a view to the static learner renderer', () => {
    const renderer = ExternalVideo.config.addNodeView?.call({})
    expect(getNodeViewComponent(renderer)).not.toBeNull()
  })

  test('has a stable node name and content attributes', () => {
    const attributes = ExternalVideo.config.addAttributes?.call({})

    expect(ExternalVideo.name).toBe('blockExternalVideo')
    expect(attributes?.url?.default).toBeNull()
    expect(attributes?.title?.default).toBeNull()
    expect(attributes?.blockObject?.default).toBeNull()
    expect(attributes?.alignment?.default).toBe('left')
    expect(attributes?.buttonLabel?.default).toBeNull()
    expect(attributes?.showButton?.default).toBe(true)
  })

  test('accepts absolute HTTP(S) links', () => {
    expect(safeExternalUrl('https://example.com/video')).toBe(
      'https://example.com/video'
    )
    expect(safeExternalUrl('http://example.com/video')).toBe(
      'http://example.com/video'
    )
  })

  test('rejects executable and relative links', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull()
    expect(safeExternalUrl('data:text/html,test')).toBeNull()
    expect(safeExternalUrl('/relative/video')).toBeNull()
  })
})
