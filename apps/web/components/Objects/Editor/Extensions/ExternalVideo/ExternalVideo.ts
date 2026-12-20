import { mergeAttributes, Node } from '@tiptap/core'
import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import dynamic from 'next/dynamic'

const ExternalVideoComponent = dynamic(
  () => import('./ExternalVideoComponent'),
  { ssr: false }
)

const ExternalVideo = Node.create({
  name: 'blockExternalVideo',
  group: 'block',
  draggable: true,
  atom: true,

  addAttributes() {
    return {
      url: { default: null },
      title: { default: null },
      blockObject: { default: null },
      alignment: { default: 'left' },
      buttonLabel: { default: null },
      showButton: { default: true },
    }
  },

  parseHTML() {
    return [{ tag: 'external-video' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['external-video', mergeAttributes(HTMLAttributes)]
  },

  addNodeView() {
    return lhNodeView(ExternalVideoComponent as any)
  },
})

export default ExternalVideo
