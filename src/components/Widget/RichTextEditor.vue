<template>
  <div class="relative">
    <div class="border border-gray-300 rounded-[8px] bg-white relative h-[128px] overflow-visible">
      <div ref="editorRef" contenteditable="true"
        class="w-full h-full text-sm font-sans bg-white focus:outline-none pr-1 pl-2 pt-2 pb-[60px] overflow-auto editor-content"
        @input="onInput" @blur="onBlur" :data-placeholder="placeholder"></div>

      <div class="absolute bottom-0 z-10 w-full px-4 py-1 text-gray-600 bg-white border-t border-gray-200">
          <div v-if="tools" class="flex items-center w-full gap-1 -ml-4">
            <div class="flex items-center flex-1 gap-1">
              <button v-if="showFormattingTools" @click.prevent="execCommand('bold')" title="Bold"
                class="p-0.5 mb-1 transition-colors rounded hover:bg-gray-200"
                :class="{ 'bg-blue-100 text-blue-600': isBoldActive }">
                <svg width="30" height="30" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <mask id="mask0_2095_24421" style="mask-type: alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="24"
                    height="25">
                    <rect y="0.5" width="24" height="24" fill="#D9D9D9" />
                  </mask>
                  <g mask="url(#mask0_2095_24421)">
                    <path
                      d="M6.7998 19.5V5.5H12.3248C13.4081 5.5 14.4081 5.83333 15.3248 6.5C16.2415 7.16667 16.6998 8.09167 16.6998 9.275C16.6998 10.125 16.5081 10.7792 16.1248 11.2375C15.7415 11.6958 15.3831 12.025 15.0498 12.225C15.4665 12.4083 15.929 12.75 16.4373 13.25C16.9456 13.75 17.1998 14.5 17.1998 15.5C17.1998 16.9833 16.6581 18.0208 15.5748 18.6125C14.4915 19.2042 13.4748 19.5 12.5248 19.5H6.7998ZM9.82481 16.7H12.4248C13.2248 16.7 13.7123 16.4958 13.8873 16.0875C14.0623 15.6792 14.1498 15.3833 14.1498 15.2C14.1498 15.0167 14.0623 14.7208 13.8873 14.3125C13.7123 13.9042 13.1998 13.7 12.3498 13.7H9.82481V16.7ZM9.82481 11H12.1498C12.6998 11 13.0998 10.8583 13.3498 10.575C13.5998 10.2917 13.7248 9.975 13.7248 9.625C13.7248 9.225 13.5831 8.9 13.2998 8.65C13.0165 8.4 12.6498 8.275 12.1998 8.275H9.82481V11Z"
                      :fill="isBoldActive ? '#2563eb' : '#666666'" />
                  </g>
                </svg>
              </button>
              <button v-if="showFormattingTools" @click.prevent="execCommand('italic')" title="Italic"
                class="mt-0.4 transition-colors rounded hover:bg-gray-200 p-1"
                :class="{ 'bg-blue-100 text-blue-600': isItalicActive }">
                <svg width="10" height="10" viewBox="0 0 21 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 14.5V12H4L7 3H3V0.5H13V3H9.5L6.5 12H10V14.5H0Z"
                    :fill="isItalicActive ? '#2563eb' : '#666666'" />
                </svg>
              </button>
              <button v-if="showFormattingTools" @click.prevent="execCommand('underline')" title="Underline"
                class="p-0.5 transition-colors rounded hover:bg-gray-200"
                :class="{ 'bg-blue-100 text-blue-600': isUnderlineActive }">
                <svg width="14" height="16" viewBox="0 0 26 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M0 18.5V16.5H14V18.5H0ZM7 14.5C5.31667 14.5 4.00833 13.975 3.075 12.925C2.14167 11.875 1.675 10.4833 1.675 8.75V0.5H4.25V8.9C4.25 9.83333 4.48333 10.5917 4.95 11.175C5.41667 11.7583 6.1 12.05 7 12.05C7.9 12.05 8.58333 11.7583 9.05 11.175C9.51667 10.5917 9.75 9.83333 9.75 8.9V0.5H12.325V8.75C12.325 10.4833 11.8583 11.875 10.925 12.925C9.99167 13.975 8.68333 14.5 7 14.5Z"
                    :fill="isUnderlineActive ? '#2563eb' : '#666666'" />
                </svg>
              </button>
              <button v-if="showFormattingTools" @click.prevent="execCommand('strikeThrough')" title="Strikethrough"
                class="p-0.5 -ml-1 transition-colors rounded hover:bg-gray-200"
                :class="{ 'bg-blue-100 text-blue-600': isStrikeThroughActive }">
                <svg width="24" height="25" viewBox="0 0 24 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <mask id="mask0_2095_24430" style="mask-type: alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="24"
                    height="25">
                    <rect y="0.5" width="24" height="24" fill="#D9D9D9" />
                  </mask>
                  <g mask="url(#mask0_2095_24430)">
                    <path
                      d="M12.15 20.4996C10.8833 20.4996 9.75833 20.1246 8.775 19.3746C7.79167 18.6246 7.08333 17.5996 6.65 16.2996L8.85 15.3496C9.08333 16.1496 9.4875 16.8079 10.0625 17.3246C10.6375 17.8413 11.35 18.0996 12.2 18.0996C12.9 18.0996 13.5333 17.9329 14.1 17.5996C14.6667 17.2663 14.95 16.7329 14.95 15.9996C14.95 15.6996 14.8917 15.4246 14.775 15.1746C14.6583 14.9246 14.5 14.6996 14.3 14.4996H17.1C17.1833 14.7329 17.2458 14.9704 17.2875 15.2121C17.3292 15.4538 17.35 15.7163 17.35 15.9996C17.35 17.4329 16.8375 18.5413 15.8125 19.3246C14.7875 20.1079 13.5667 20.4996 12.15 20.4996ZM2 12.4996V10.4996H22V12.4996H2ZM12.05 4.34961C13.15 4.34961 14.1125 4.62044 14.9375 5.16211C15.7625 5.70378 16.4 6.53294 16.85 7.64961L14.65 8.62461C14.5 8.14128 14.2208 7.70794 13.8125 7.32461C13.4042 6.94128 12.8333 6.74961 12.1 6.74961C11.4167 6.74961 10.85 6.90378 10.4 7.21211C9.95 7.52044 9.7 7.94961 9.65 8.49961H7.25C7.28333 7.34961 7.7375 6.37044 8.6125 5.56211C9.4875 4.75378 10.6333 4.34961 12.05 4.34961Z"
                      :fill="isStrikeThroughActive ? '#2563eb' : '#666666'" />
                  </g>
                </svg>
              </button>

              <button v-if="showEmojiButton" ref="emojiToggleButtonRef" @click="toggleEmojiPicker" :title="$t('Widget.RichTextEditor.2')"
                class="flex items-center justify-center mt-0.5 p-1 mr-1 transition-colors rounded hover:bg-gray-200">
                <svg width="16" height="17" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <mask id="mask0_2095_24433" style="mask-type: alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="24"
                    height="25">
                    <rect y="0.5" width="24" height="24" fill="#D9D9D9" />
                  </mask>
                  <g mask="url(#mask0_2095_24433)">
                    <path
                      d="M12 22.5C10.6167 22.5 9.31667 22.2375 8.1 21.7125C6.88333 21.1875 5.825 20.475 4.925 19.575C4.025 18.675 3.3125 17.6167 2.7875 16.4C2.2625 15.1833 2 13.8833 2 12.5C2 11.1167 2.2625 9.81667 2.7875 8.6C3.3125 7.38333 4.025 6.325 4.925 5.425C5.825 4.525 6.88333 3.8125 8.1 3.2875C9.31667 2.7625 10.6167 2.5 12 2.5C12.7167 2.5 13.4083 2.57083 14.075 2.7125C14.7417 2.85417 15.3833 3.05833 16 3.325V5.575C15.4167 5.24167 14.7875 4.97917 14.1125 4.7875C13.4375 4.59583 12.7333 4.5 12 4.5C9.78333 4.5 7.89583 5.27917 6.3375 6.8375C4.77917 8.39583 4 10.2833 4 12.5C4 14.7167 4.77917 16.6042 6.3375 18.1625C7.89583 19.7208 9.78333 20.5 12 20.5C14.2167 20.5 16.1042 19.7208 17.6625 18.1625C19.2208 16.6042 20 14.7167 20 12.5C20 11.9667 19.9458 11.45 19.8375 10.95C19.7292 10.45 19.5833 9.96667 19.4 9.5H21.55C21.7 9.98333 21.8125 10.4708 21.8875 10.9625C21.9625 11.4542 22 11.9667 22 12.5C22 13.8833 21.7375 15.1833 21.2125 16.4C20.6875 17.6167 19.975 18.675 19.075 19.575C18.175 20.475 17.1167 21.1875 15.9 21.7125C14.6833 22.2375 13.3833 22.5 12 22.5ZM20 7.5V5.5H18V3.5H20V1.5H22V3.5H24V5.5H22V7.5H20ZM15.5 11.5C15.9167 11.5 16.2708 11.3542 16.5625 11.0625C16.8542 10.7708 17 10.4167 17 10C17 9.58333 16.8542 9.22917 16.5625 8.9375C16.2708 8.64583 15.9167 8.5 15.5 8.5C15.0833 8.5 14.7292 8.64583 14.4375 8.9375C14.1458 9.22917 14 9.58333 14 10C14 10.4167 14.1458 10.7708 14.4375 11.0625C14.7292 11.3542 15.0833 11.5 15.5 11.5ZM8.5 11.5C8.91667 11.5 9.27083 11.3542 9.5625 11.0625C9.85417 10.7708 10 10.4167 10 10C10 9.58333 9.85417 9.22917 9.5625 8.9375C9.27083 8.64583 8.91667 8.5 8.5 8.5C8.08333 8.5 7.72917 8.64583 7.4375 8.9375C7.14583 9.22917 7 9.58333 7 10C7 10.4167 7.14583 10.7708 7.4375 11.0625C7.72917 11.3542 8.08333 11.5 8.5 11.5ZM12 18C13.1333 18 14.1625 17.6792 15.0875 17.0375C16.0125 16.3958 16.6833 15.55 17.1 14.5H6.9C7.31667 15.55 7.9875 16.3958 8.9125 17.0375C9.8375 17.6792 10.8667 18 12 18Z"
                      fill="#666666" />
                  </g>
                </svg>
              </button>

              <div class="relative cursor-pointer" @click="getVariable" :class="attributeButtonMargin">
                <svg class="absolute w-4 h-4 text-gray-500 -translate-y-1/2 pointer-events-none left-1 mt-2.5"
                  xmlns="http://www.w3.org/2000/svg">
                  <mask id="mask0_2095_24437" style="mask-type: alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="15"
                    height="15">
                    <rect y="0.1" width="18" height="18" fill="#D9D9D9" />
                  </mask>
                  <g mask="url(#mask0_2095_24437)">
                    <path
                      d="M9 9.5C8.15 9.5 7.4375 9.2125 6.8625 8.6375C6.2875 8.0625 6 7.35 6 6.5C6 5.66667 6.2875 4.95833 6.8625 4.375C7.4375 3.79167 8.15 3.5 9 3.5C9.83333 3.5 10.5417 3.79167 11.125 4.375C11.7083 4.95833 12 5.66667 12 6.5C12 7.35 11.7083 8.0625 11.125 8.6375C10.5417 9.2125 9.83333 9.5 9 9.5ZM9 7.5C9.28333 7.5 9.52083 7.40417 9.7125 7.2125C9.90417 7.02083 10 6.78333 10 6.5C10 6.21667 9.90417 5.97917 9.7125 5.7875C9.52083 5.59583 9.28333 5.5 9 5.5C8.71667 5.5 8.47917 5.59583 8.2875 5.7875C8.09583 5.97917 8 6.21667 8 6.5C8 6.78333 8.09583 7.02083 8.2875 7.2125C8.47917 7.40417 8.71667 7.5 9 7.5ZM3 15.5V13.6C3 13.25 3.0875 12.9208 3.2625 12.6125C3.4375 12.3042 3.675 12.0583 3.975 11.875C4.74167 11.425 5.54583 11.0833 6.3875 10.85C7.22917 10.6167 8.1 10.5 9 10.5C9.9 10.5 10.7708 10.6167 11.6125 10.85C12.4542 11.0833 13.2583 11.425 14.025 11.875C14.325 12.0583 14.5625 12.3042 14.7375 12.6125C14.9125 12.9208 15 13.25 15 13.6V15.5H3ZM9 12.5C8.31667 12.5 7.65 12.5833 7 12.75C6.35 12.9167 5.73333 13.1667 5.15 13.5H12.85C12.2667 13.1667 11.65 12.9167 11 12.75C10.35 12.5833 9.68333 12.5 9 12.5Z"
                      fill="#666666" />
                  </g>
                </svg>
                <span
                  class="text-xs leading-none border border-[#666] rounded-[4px]  pl-6 pr-1 py-[1px] text-gray-700 font-regular mr-2 inline-block whitespace-nowrap">
                  {{ $t("Widget.RichTextEditor.1") }}
                </span>
              </div>
            </div>
            <div class="text-xs text-gray-500 whitespace-nowrap">
              {{ messageBody.length }}/{{ maxLength }}
            </div>
          </div>
          <div v-else class="text-xs text-right text-gray-500 whitespace-nowrap ">
            {{ messageBody.length }}/{{ maxLength }}
          </div>
      </div>

      <div v-if="showEmojiPicker" ref="emojiPickerRef" @click.stop
        class="absolute bottom-[60px] left-0 z-50 bg-white shadow-lg rounded border border-gray-200">
        <EmojiPicker :native="true" @select="addEmoji" />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import EmojiPicker from "vue3-emoji-picker";
import "vue3-emoji-picker/css";
import DOMPurify from "dompurify";

export default defineComponent({
  name: "RichTextEditor",
  components: { EmojiPicker },
  props: {
    modelValue: {
      type: String,
      default: "",
    },
    maxLength: {
      type: Number,
      default: 1000,
    },
    variables: {
      type: Array as PropType<string[]>,
      default: () => ["{{name}}", "{{email}}", "{{phone}}"],
    },
    placeholder: {
      type: String,
      default: "",
    },
    tools: {
      type: Boolean,
      default: true,
    },
    showFormattingTools: {
      type: Boolean,
      default: true,
    },
    showEmojiButton: {
      type: Boolean,
      default: true,
    },
    attributeButtonMargin: {
      type: String,
      default: '',
    },
    disableLineBreaks: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["update:modelValue", "attributeAdded", "attributeDel"],
  setup(props, { emit }) {
    const editorRef = ref<HTMLElement | null>(null);
    const messageBody = ref("");
    const showEmojiPicker = ref(false);

    // Formatting states
    const isBoldActive = ref(false);
    const isItalicActive = ref(false);
    const isUnderlineActive = ref(false);
    const isStrikeThroughActive = ref(false);

    const emojiPickerRef = ref<HTMLElement | null>(null);
    const emojiToggleButtonRef = ref<HTMLElement | null>(null);

    let isInternalUpdate = false;
    let currentSelection: Range | null = null;
    let savedCursorPosition: Range | null = null;
    let savedRange: Range | null = null;

    // 🔥 UPDATED: Convert WhatsApp format to HTML for editing
    function convertWhatsAppToHTML(whatsappText: string): string {
      if (!whatsappText) return "";

      // Protect placeholders so formatting regex doesn't touch content inside {{...}}
      const placeholderPattern = /\{\{[^}]+\}\}/g;
      const placeholders: string[] = [];
      const protectedText = whatsappText.replace(placeholderPattern, (match) => {
        const token = `[[PH${placeholders.length}]]`;
        placeholders.push(match);
        return token;
      });

      // Convert WhatsApp formatting to HTML on protected text
      let html = protectedText;

      // Bold: *text* -> <b>text</b>
      html = html.replace(/\*(.*?)\*/g, '<b>$1<\/b>');

      // Italic: _text_ -> <i>text</i>
      html = html.replace(/_(.*?)_/g, '<i>$1<\/i>');

      // Strikethrough: ~text~ -> <s>text</s>
      html = html.replace(/~(.*?)~/g, '<s>$1<\/s>');

      // Handle line breaks - WhatsApp uses \n, HTML needs <br>
      html = html.replace(/\n/g, '<br>');

      // Handle multiple spaces
      html = html.replace(/  /g, ' &nbsp;');

      // Restore placeholders
      html = html.replace(/\[\[PH(\d+)\]\]/g, (_m, idx) => {
        const i = Number(idx);
        return Number.isFinite(i) && placeholders[i] !== undefined ? placeholders[i] : '';
      });

      return html;
    }

    // 🔥 UPDATED: Convert HTML to WhatsApp format for saving
    function convertHTMLToWhatsApp(html: string): string {
      if (!html) return "";

      // Protect placeholders so HTML stripping doesn't alter {{...}}
      const placeholderPattern = /\{\{[^}]+\}\}/g;
      const placeholders: string[] = [];
      const protectedHtml = html.replace(placeholderPattern, (match) => {
        const token = `[[PH${placeholders.length}]]`;
        placeholders.push(match);
        return token;
      });

      let text = protectedHtml;

      // Convert HTML formatting to WhatsApp format
      text = text.replace(/<b>(.*?)<\/b>/g, '*$1*');
      text = text.replace(/<strong>(.*?)<\/strong>/g, '*$1*');
      text = text.replace(/<i>(.*?)<\/i>/g, '_$1_');
      text = text.replace(/<em>(.*?)<\/em>/g, '_$1_');
      text = text.replace(/<u>(.*?)<\/u>/g, '_$1_');
      text = text.replace(/<strike>(.*?)<\/strike>/g, '~$1~');
      text = text.replace(/<s>(.*?)<\/s>/g, '~$1~');

      // Remove all other HTML tags
      text = text.replace(/<[^>]*>/g, '');

      // Convert HTML entities
      text = text.replace(/&nbsp;/g, ' ');
      text = text.replace(/&lt;/g, '<');
      text = text.replace(/&gt;/g, '>');
      text = text.replace(/&amp;/g, '&');
      text = text.replace(/&quot;/g, '"');
      text = text.replace(/&#39;/g, "'");

      // Convert <br> tags to newlines
      text = text.replace(/<br\s*\/?>/gi, '\n');

      // Clean up multiple spaces and trim
      text = text.replace(/\s+/g, ' ').trim();

      // Restore placeholders
      text = text.replace(/\[\[PH(\d+)\]\]/g, (_m, idx) => {
        const i = Number(idx);
        return Number.isFinite(i) && placeholders[i] !== undefined ? placeholders[i] : '';
      });

      return text;
    }

    // 🔥 NEW: Get WhatsApp formatted text for API (tanpa HTML)
    function getWhatsAppText(): string {
      const html = editorRef.value?.innerHTML || "";
      return convertHTMLToWhatsApp(html);
    }

    // Save and restore selection methods
    function saveSelection(): Range | null {
      if (window.getSelection && editorRef.value) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          if (editorRef.value.contains(range.commonAncestorContainer)) {
            return range.cloneRange();
          }
        }
      }
      return null;
    }

    function restoreSelection(range: Range | null) {
      if (range && editorRef.value) {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
          editorRef.value.focus();
        }
      }
    }

    // Check if text is formatted
    function isTextFormatted(range: Range, tags: string[]): boolean {
      const container = range.commonAncestorContainer;
      const element = container.nodeType === Node.TEXT_NODE ?
        container.parentElement : container;

      let current = element as Element;
      while (current && current !== editorRef.value) {
        if (current.tagName && tags.includes(current.tagName)) {
          return true;
        }
        current = current.parentElement;
      }

      // Check selection contents
      const contents = range.cloneContents();
      const walker = document.createTreeWalker(
        contents,
        NodeFilter.SHOW_ELEMENT,
        null
      );

      let node;
      while (node = walker.nextNode()) {
        if (tags.includes((node as Element).tagName)) {
          return true;
        }
      }

      return false;
    }

    // Remove formatting
    function removeFormatting(range: Range, tags: string[]) {
      const selectedText = range.toString();

      let formattingElement: Element | null = null;
      let current = range.commonAncestorContainer;

      if (current.nodeType === Node.TEXT_NODE) {
        current = current.parentElement;
      }

      while (current && current !== editorRef.value) {
        if ((current as Element).tagName && tags.includes((current as Element).tagName)) {
          formattingElement = current as Element;
          break;
        }
        current = (current as Element).parentElement;
      }

      if (formattingElement) {
        const textNode = document.createTextNode(formattingElement.textContent || '');
        formattingElement.parentNode?.replaceChild(textNode, formattingElement);
      } else {
        const textNode = document.createTextNode(selectedText);
        range.deleteContents();
        range.insertNode(textNode);
      }
    }

    // Improved execCommand with toggle functionality
    function execCommand(command: string) {
      if (!editorRef.value) return;

      editorRef.value.focus();
      const savedRange = saveSelection();
      const selection = window.getSelection();

      if (!selection || selection.rangeCount === 0) {
        // No selection, just update state for next typing
        updateFormattingState(command, !getCurrentFormattingState(command));
        document.execCommand(command, false, null);
        if (savedRange) restoreSelection(savedRange);
        onInput();
        return;
      }

      const range = selection.getRangeAt(0);
      const selectedText = range.toString();

      if (selectedText) {
        const tags = getTagsForCommand(command);
        const isFormatted = isTextFormatted(range, tags);

        if (isFormatted) {
          // Remove formatting
          removeFormatting(range, tags);
          updateFormattingState(command, false);
        } else {
          // Add formatting
          document.execCommand(command, false, null);
          updateFormattingState(command, true);
        }

        selection.removeAllRanges();
        onInput();
      } else {
        // No text selected, just toggle command
        document.execCommand(command, false, null);
        updateFormattingState(command, !getCurrentFormattingState(command));
        if (savedRange) restoreSelection(savedRange);
        onInput();
      }
    }

    // Get tags for each command
    function getTagsForCommand(command: string): string[] {
      switch (command) {
        case 'bold': return ['B', 'STRONG'];
        case 'italic': return ['I', 'EM'];
        case 'underline': return ['U'];
        case 'strikeThrough': return ['STRIKE', 'S'];
        default: return [];
      }
    }

    // Update formatting state
    function updateFormattingState(command: string, state: boolean) {
      switch (command) {
        case 'bold':
          isBoldActive.value = state;
          break;
        case 'italic':
          isItalicActive.value = state;
          break;
        case 'underline':
          isUnderlineActive.value = state;
          break;
        case 'strikeThrough':
          isStrikeThroughActive.value = state;
          break;
      }
    }

    // Get current formatting state
    function getCurrentFormattingState(command: string): boolean {
      switch (command) {
        case 'bold': return isBoldActive.value;
        case 'italic': return isItalicActive.value;
        case 'underline': return isUnderlineActive.value;
        case 'strikeThrough': return isStrikeThroughActive.value;
        default: return false;
      }
    }

    // Update formatting states based on current selection
    function updateFormattingStates() {
      if (!editorRef.value) return;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);

        isBoldActive.value = isTextFormatted(range, ['B', 'STRONG']);
        isItalicActive.value = isTextFormatted(range, ['I', 'EM']);
        isUnderlineActive.value = isTextFormatted(range, ['U']);
        isStrikeThroughActive.value = isTextFormatted(range, ['STRIKE', 'S']);
      }
    }

    // Handle selection changes
    function handleSelectionChange() {
      setTimeout(() => {
        updateFormattingStates();
      }, 10);
    }

    watch(
      () => props.modelValue,
      (newValue) => {
        if (
          !isInternalUpdate &&
          editorRef.value &&
          editorRef.value.innerHTML !== newValue
        ) {
          // 🔥 UPDATED: Convert WhatsApp format to HTML when loading data
          const htmlContent = convertWhatsAppToHTML(newValue);
          editorRef.value.innerHTML = htmlContent;
          messageBody.value = htmlContent;
          // Update formatting states after content change
          nextTick(() => {
            updateFormattingStates();
          });
        }
      },
      { immediate: true }
    );

    function onInput() {
      isInternalUpdate = true;
      const content = editorRef.value?.innerHTML || "";

      // --- Sanitize user input (keep basic formatting tags)
      let cleanContent = DOMPurify.sanitize(content, {
        USE_PROFILES: { html: true },
        ADD_TAGS: ["b", "i", "u", "s", "strike", "strong", "em"],
      });

      // Normalize spaces
      cleanContent = cleanContent.replace(/&nbsp;/g, " ");

      // Handle empty placeholder state
      if (
        cleanContent.trim() === "<br>" ||
        cleanContent.trim() === "<p><br></p>"
      ) {
        cleanContent = "";
      }

      // --- Extract plain text (no HTML) to check length
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = cleanContent;
      const plainText = tempDiv.textContent || tempDiv.innerText || "";

      // --- Enforce maxLength on plain text
      if (plainText.length > props.maxLength) {
        // Trim text manually, but preserve HTML tags if possible
        const trimmedText = plainText.substring(0, props.maxLength);

        // Replace editor content with trimmed version (escaped safely)
        if (editorRef.value) {
          editorRef.value.innerText = trimmedText;

          // Move cursor to the end of text
          const range = document.createRange();
          range.selectNodeContents(editorRef.value);
          range.collapse(false);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }

        cleanContent = trimmedText;
      }

      // --- Update reactive values
      messageBody.value = cleanContent;
      emit("update:modelValue", cleanContent);

      // --- Refresh bold/italic state
      updateFormattingStates();

      // --- Reset flag
      setTimeout(() => {
        isInternalUpdate = false;
      }, 0);
    }

    function onBlur() {
      // Save cursor position when editor loses focus
      savedCursorPosition = saveSelection();
      onInput();
      isInternalUpdate = false;
    }

    function toggleEmojiPicker() {
      if (!showEmojiPicker.value) {
        // Simpan posisi kursor sebelum buka emoji picker
        savedCursorPosition = saveSelection();
        savedRange = savedCursorPosition;
      }
      showEmojiPicker.value = !showEmojiPicker.value;
    }

    function addEmoji(emojiObject: any) {
      const emojiChar =
        emojiObject.i || emojiObject.native || emojiObject.emoji || "";
      if (!emojiChar) return;

      editorRef.value?.focus();

      // Gunakan saved cursor position jika ada
      let range: Range | null = null;

      if (savedCursorPosition && editorRef.value?.contains(savedCursorPosition.commonAncestorContainer)) {
        // Restore saved cursor position
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(savedCursorPosition);
        range = savedCursorPosition;
      } else {
        // Fallback ke selection saat ini
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        range = sel.getRangeAt(0);
      }

      // Insert emoji di posisi range
      range.deleteContents();
      const textNode = document.createTextNode(emojiChar);
      range.insertNode(textNode);

      // Set cursor setelah emoji
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);

      // Clear saved position
      savedCursorPosition = null;
      savedRange = null;

      onInput();
      showEmojiPicker.value = false;
    }

    function insertVariable(variable: string) {
      if (!variable) return;

      console.log('insertVariable called with:', variable);
      console.log('savedCursorPosition:', savedCursorPosition);

      editorRef.value?.focus();

      // Gunakan savedRange jika ada, atau ambil selection saat ini
      const range = savedRange || saveSelection();
      if (!range) {
        // Jika tidak ada selection, buat range di akhir konten
        const sel = window.getSelection();
        if (!sel) return;

        const newRange = document.createRange();
        newRange.selectNodeContents(editorRef.value!);
        newRange.collapse(false); // collapse ke akhir
        sel.removeAllRanges();
        sel.addRange(newRange);
        savedRange = newRange;
      }

      // Restore selection
      if (savedRange) {
        restoreSelection(savedRange);
      }

      const sel = window.getSelection();

      // Try to restore saved cursor position
      if (savedCursorPosition) {
        try {
          // Check if saved position is still valid
          if (editorRef.value?.contains(savedCursorPosition.commonAncestorContainer)) {
            console.log('Restoring saved cursor position');
            sel?.removeAllRanges();
            sel?.addRange(savedCursorPosition);
          } else {
            console.log('Saved position invalid, using end position');
            // Saved position is invalid, find a safe position
            const range = document.createRange();
            range.selectNodeContents(editorRef.value!);
            range.collapse(false);
            sel?.removeAllRanges();
            sel?.addRange(range);
          }
        } catch (error) {
          // If there's any error with the saved position, fall back to end
          console.warn('Error restoring cursor position:', error);
          const range = document.createRange();
          range.selectNodeContents(editorRef.value!);
          range.collapse(false);
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      } else {
        console.log('No saved position, using end position');
        // No saved position, insert at the end
        const range = document.createRange();
        range.selectNodeContents(editorRef.value!);
        range.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }

      // Insert the variable at the current cursor position
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        console.log('Inserting at range:', range);
        range.deleteContents();
        const node = document.createTextNode(variable);
        range.insertNode(node);

        // Move cursor after the inserted text
        range.setStartAfter(node);
        range.setEndAfter(node);
        sel.removeAllRanges();
        sel.addRange(range);
      }

      // Clear saved position after use
      savedCursorPosition = null;
      onInput();
    }

    function saveCursorPosition() {
      savedCursorPosition = saveSelection();
      savedRange = savedCursorPosition;
    }

    function handleClickOutside(event: MouseEvent) {
      if (!showEmojiPicker.value) return;

      const target = event.target as Node;

      // Check if click is inside emoji toggle button
      if (emojiToggleButtonRef.value?.contains(target)) {
        return;
      }

      // Check if click is inside emoji picker container
      if (emojiPickerRef.value?.contains(target)) {
        return;
      }

      // Check if click is on emoji picker elements (vue3-emoji-picker might render outside ref)
      const clickedElement = event.target as HTMLElement;
      if (clickedElement.closest('.v3-emoji-picker') || clickedElement.closest('[class*="emoji"]')) {
        return;
      }

      // Click is outside, close picker
      showEmojiPicker.value = false;
    }

    function handleKeyDown(event: KeyboardEvent) {
      // Prevent Enter key if line breaks are disabled
      if (props.disableLineBreaks && event.key === 'Enter') {
        event.preventDefault();
        return false;
      }
    }

    onMounted(() => {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("selectionchange", handleSelectionChange);

      // Initialize formatting states
      if (editorRef.value) {
        editorRef.value.addEventListener('input', onInput);
        editorRef.value.addEventListener('blur', onBlur);
        editorRef.value.addEventListener('focus', updateFormattingStates);
        editorRef.value.addEventListener('keydown', handleKeyDown);
      }

      const editor = editorRef.value;
  if (!editor) return;

  // 🔎 Track cursor movement
  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    if (!editor.contains(range.startContainer)) return;

    // Cari teks dalam {{...}}
    const textContent = editor.innerText;
    const cursorPos = range.startOffset;
    const node = range.startContainer;

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || "";
      const match = /\{\{.*?\}\}/g;
      let m;
      while ((m = match.exec(text)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        if (cursorPos >= start && cursorPos <= end) {
          // 👉 Cursor ada di dalam blok {{...}}, select full blok
          const newRange = document.createRange();
          newRange.setStart(node, start);
          newRange.setEnd(node, end);
          sel.removeAllRanges();
          sel.addRange(newRange);
        }
      }
    }
  });

  editor.addEventListener("keydown", (e: KeyboardEvent) => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);

  if (range.startContainer.nodeType !== Node.TEXT_NODE) return;

  const node = range.startContainer as Text;
  const text = node.textContent || "";
  const cursorPos = range.startOffset;

  // ---- HANDLE DELETE/BACKSPACE ----
  if (e.key === "Backspace" || e.key === "Delete") {
  const match = /\{\{.*?\}\}/g;
  let m;
  let tokenIndex = 0; // counter token keberapa
  while ((m = match.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;

    if (cursorPos >= start && cursorPos <= end) {
      e.preventDefault();

      // Emit event ke parent berisi posisi token (index)
      emit("attributeDel", {
        position: tokenIndex, // urutan token
      });

      // Update content (hapus blok dari editor)
      const before = text.slice(0, start);
      const after = text.slice(end);
      node.textContent = before + after;

      // Reset cursor ke posisi `start`
      const newRange = document.createRange();
      newRange.setStart(node.firstChild || node, start);
      newRange.setEnd(node.firstChild || node, start);
      sel.removeAllRanges();
      sel.addRange(newRange);

      break; // stop setelah ketemu
    }
    tokenIndex++;
  }
}

  // ---- HANDLE ARROW RIGHT ----
  if (e.key === "ArrowRight") {
  const node = range.startContainer as Text;
  const text = node.textContent || "";
  const cursorPos = range.startOffset;

  // cari blok {{...}}
  const match = /\{\{.*?\}\}/g;
  let m;
  while ((m = match.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;

    // CASE 1: di dalam {{...}} → lompat ke setelah }}
    if (cursorPos > start && cursorPos < end) {
      e.preventDefault();
      const newRange = document.createRange();
      newRange.setStart(node, end);
      newRange.setEnd(node, end);
      sel.removeAllRanges();
      sel.addRange(newRange);
      return;
    }

    // CASE 2: tepat setelah }} → lompat ke kata berikutnya
    if (cursorPos === end) {
      const afterText = text.slice(end);

      // cari spasi lalu kata
      const m2 = afterText.match(/^(\s*)(\S+)/);
      if (m2) {
        e.preventDefault();
        const jumpPos = end + m2[1].length; // lewati spasi
        const newRange = document.createRange();
        newRange.setStart(node, jumpPos);
        newRange.setEnd(node, jumpPos);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
      return;
    }
  }
}

});
    });

    onBeforeUnmount(() => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("selectionchange", handleSelectionChange);

      if (editorRef.value) {
        editorRef.value.removeEventListener('input', onInput);
        editorRef.value.removeEventListener('blur', onBlur);
        editorRef.value.removeEventListener('focus', updateFormattingStates);
        editorRef.value.removeEventListener('keydown', handleKeyDown);
      }
    });

    return {
      editorRef,
      messageBody,
      showEmojiPicker,
      emojiPickerRef,
      emojiToggleButtonRef,
      // Formatting states
      isBoldActive,
      isItalicActive,
      isUnderlineActive,
      isStrikeThroughActive,
      // 🔥 NEW: Expose WhatsApp conversion methods
      getWhatsAppText,
      convertWhatsAppToHTML,
      convertHTMLToWhatsApp,
      onInput,
      onBlur,
      execCommand,
      toggleEmojiPicker,
      addEmoji,
      insertVariable,
      saveCursorPosition,
      saveSelection,
      restoreSelection,
      // 🔥 NEW: Expose cursor position management
      get savedCursorPosition() { return savedCursorPosition; },
      set savedCursorPosition(value) { savedCursorPosition = value; },
      get savedRange() { return savedRange; },
      set savedRange(value) { savedRange = value; },
    };
  },
  methods: {
    async getVariable() {
      // Explicitly save cursor position before modal opens
      console.log('Getting variable, saving cursor position...');
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && this.editorRef?.contains(selection.getRangeAt(0).commonAncestorContainer)) {
        this.savedCursorPosition = selection.getRangeAt(0).cloneRange();
        console.log('Cursor position saved:', this.savedCursorPosition);
      } else {
        console.log('No valid selection to save');
      }

      const res = await this.$helper.showModal("TemplateAttributes");
      console.log('Modal returned:', res);

      if (res && res.value) {
        // Insert hanya {{attribute}} tanpa default value
        const variableText = `{{${res.value}}}`;
        this.insertVariable(variableText);

        // Emit event untuk menyimpan default value di parent component
        if (res.defaultValue) {
          this.$emit('attributeAdded', {
            attribute: res.value,
            defaultValue: res.defaultValue
          });
        }
      }
    },

  }
});
</script>

<style scoped>
.editor-content[contenteditable]:empty::before {
  content: attr(data-placeholder);
  color: #999;
  pointer-events: none;
  display: block;
}

button>svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}

/* 🔥 NEW: Active state styles */
.bg-blue-100 {
  background-color: #dbeafe;
}

.text-blue-600 {
  color: #2563eb;
}

/* 🔥 NEW: Button hover effects */
button:hover {
  transform: scale(1.05);
  transition: transform 0.1s ease;
}

button:active {
  transform: scale(0.55);
}

/* 🔥 NEW: Ensure formatting is visible in editor */
.editor-content b,
.editor-content strong {
  font-weight: bold;
}

.editor-content i,
.editor-content em {
  font-style: italic;
}

.editor-content u {
  text-decoration: underline;
}

.editor-content strike,
.editor-content s {
  text-decoration: line-through;
}
</style>