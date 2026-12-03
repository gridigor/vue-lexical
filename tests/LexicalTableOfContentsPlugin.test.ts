import { $createHeadingNode, $isHeadingNode, HeadingNode } from '@lexical/rich-text'
import {
  $applyNodeReplacement,
  $createParagraphNode,
  $createTextNode,
  $getEditor,
  $getNodeByKey,
  $getRoot,
  TextNode,
} from 'lexical'
import type { LexicalEditor, NodeKey } from 'lexical'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { LexicalComposer } from '../src/LexicalComposer'
import { useLexicalComposer } from '../src/LexicalComposerContext'
import {
  TableOfContentsPlugin,
  type TableOfContentsEntry,
} from '../src/LexicalTableOfContentsPlugin'

const onError = (error: Error) => {
  throw error
}

// Reports whether a read gave it an active editor. Node code is free to reach
// for the editor, so the plugin has to read through the editor rather than
// through the bare editor state.
class EditorProbeTextNode extends TextNode {
  static getType(): string {
    return 'table-of-contents-editor-probe'
  }

  static clone(node: EditorProbeTextNode): EditorProbeTextNode {
    return new EditorProbeTextNode(node.getStoredText(), node.getKey())
  }

  getTextContent(): string {
    try {
      $getEditor()
      return 'active editor'
    } catch {
      return 'no active editor'
    }
  }

  getStoredText(): string {
    return super.getTextContent()
  }
}

async function flushEditor(): Promise<void> {
  await Promise.resolve()
  await nextTick()
  await Promise.resolve()
  await nextTick()
}

describe('LexicalTableOfContentsPlugin', () => {
  it('tracks heading creation, text, order, and removal', async () => {
    let editor: LexicalEditor | undefined
    let firstKey: NodeKey | undefined
    let secondKey: NodeKey | undefined

    const CaptureEditor = defineComponent({
      setup() {
        editor = useLexicalComposer()
        return () => null
      },
    })

    const wrapper = mount(LexicalComposer, {
      props: {
        initialConfig: {
          namespace: 'table-of-contents',
          nodes: [HeadingNode],
          onError,
          editorState: () => {
            const first = $createHeadingNode('h1').append($createTextNode('First'))
            const second = $createHeadingNode('h2').append($createTextNode('Second'))
            firstKey = first.getKey()
            secondKey = second.getKey()
            $getRoot().append(
              $createParagraphNode().append($createTextNode('Introduction')),
              first,
              second,
            )
          },
        },
      },
      slots: {
        default: () => [
          h(CaptureEditor),
          h(TableOfContentsPlugin, null, {
            default: ({ tableOfContents }: { tableOfContents: TableOfContentsEntry[] }) =>
              h(
                'ol',
                tableOfContents.map(([key, text, tag]) =>
                  h('li', { 'data-key': key, 'data-tag': tag }, text),
                ),
              ),
          }),
        ],
      },
    })
    await flushEditor()

    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['First', 'Second'])
    expect(wrapper.findAll('li').map((item) => item.attributes('data-tag'))).toEqual(['h1', 'h2'])

    if (editor === undefined || firstKey === undefined || secondKey === undefined) {
      throw new Error('Test editor was not initialized')
    }
    const activeEditor = editor as LexicalEditor
    const activeFirstKey = firstKey as NodeKey
    const activeSecondKey = secondKey as NodeKey

    activeEditor.update(
      () => {
        const first = $getNodeByKey(activeFirstKey)
        const second = $getNodeByKey(activeSecondKey)
        if ($isHeadingNode(first)) {
          first.clear().append($createTextNode('First updated'))
        }
        if ($isHeadingNode(first) && $isHeadingNode(second)) {
          first.insertBefore(second)
        }
      },
      { discrete: true },
    )
    await flushEditor()
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['Second', 'First updated'])

    activeEditor.update(
      () => {
        $getNodeByKey(activeSecondKey)?.remove()
        $getRoot().append($createHeadingNode('h3').append($createTextNode('Third')))
      },
      { discrete: true },
    )
    await flushEditor()
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['First updated', 'Third'])

    activeEditor.update(
      () => {
        $getRoot().selectStart()
      },
      { discrete: true },
    )
    await flushEditor()
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['First updated', 'Third'])

    wrapper.unmount()
    activeEditor.update(() => {
      $getRoot().clear()
    })
  })

  it('reads headings with an active editor', async () => {
    let editor: LexicalEditor | undefined
    let entries: TableOfContentsEntry[] = []

    const CaptureEditor = defineComponent({
      setup() {
        editor = useLexicalComposer()
        return () => null
      },
    })

    const wrapper = mount(LexicalComposer, {
      props: {
        initialConfig: {
          namespace: 'table-of-contents-active-editor',
          nodes: [HeadingNode, EditorProbeTextNode],
          onError,
          editorState: () => {
            $getRoot().append(
              $createHeadingNode('h1').append(
                $applyNodeReplacement(new EditorProbeTextNode('probe')),
              ),
            )
          },
        },
      },
      slots: {
        default: () => [
          h(CaptureEditor),
          h(TableOfContentsPlugin, null, {
            default: (slotProps: { tableOfContents: TableOfContentsEntry[] }) => {
              entries = slotProps.tableOfContents
              return null
            },
          }),
        ],
      },
    })
    await flushEditor()

    expect(entries.map((entry) => entry[1])).toEqual(['active editor'])

    // The update listener reads the state it is handed, which must also carry
    // the editor.
    editor!.update(
      () => {
        $getRoot().append(
          $createHeadingNode('h2').append($applyNodeReplacement(new EditorProbeTextNode('second'))),
        )
      },
      { discrete: true },
    )
    await flushEditor()

    expect(entries.map((entry) => entry[1])).toEqual(['active editor', 'active editor'])
    wrapper.unmount()
  })

  it('requires HeadingNode and supports an omitted slot', () => {
    expect(() =>
      mount(LexicalComposer, {
        props: {
          initialConfig: { namespace: 'missing-heading', onError },
        },
        slots: { default: () => h(TableOfContentsPlugin) },
      }),
    ).toThrow(/HeadingNode must be registered/)

    const wrapper = mount(LexicalComposer, {
      props: {
        initialConfig: {
          namespace: 'empty-table-of-contents',
          nodes: [HeadingNode],
          onError,
        },
      },
      slots: { default: () => h(TableOfContentsPlugin) },
    })
    expect(wrapper.html()).toBe('')
  })
})
