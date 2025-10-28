<template>
  <div>
    <div ref="modalContainer" v-if="status"
      class="w-full overflow-x-hidden overflow-y-auto max-h-screen fixed inset-0 z-50 outline-none focus:outline-none justify-center items-center flex">
      <div class="relative my-10 mx-4 transition-all" :class="[
        'bg-white rounded-lg shadow-lg max-h-screen',
        size === 'full'
          ? 'w-full'
          : size === 'xl'
            ? 'w-4/5'
            : size === 'md'
              ? 'w-1/2'
              : size === 'sm'
                ? 'w-1/3'
                : size === 'xs'
                  ? 'w-1/8'
                  : '',
        overflow ? 'overflow-y-auto' : '',
      ]">
        <!--content-->
        <div ref="contentModal" class="border-0 rounded-lg shadow-lg bg-white outline-none focus:outline-none">
          <!--header-->
          <div v-if="isHeader"
            class="flex justify-between border-b border-solid border-slate-200 rounded-t items-center">
            <h3 class="text-wrap break-words" :class="size == 'xs' || size == 'sm' ? 'text-lg p-2' : headClass">
              {{ $t(selected.title) ?? "Not Found" }}
            </h3>
            <button :class="closeClass ? closeClass : 'text-red-500'" @click="close">
              <WidgetIcon icon="x" />
            </button>
          </div>

          <div :class="[
            bodyClass ? bodyClass : '',
            selected.title != 'Alert' ? 'p-4' : 'p-0',
          ]" class="w-full h-full">
            <component @close="close" @actions="action" :is="selected.component" v-bind="modal.data" />
          </div>

          <!--footer-->
          <div v-if="selected.footer"
            class="flex items-center justify-end p-6 border-t border-solid border-slate-200 rounded-b">
            <component :is="selected.footer" />
          </div>
        </div>
      </div>
    </div>

    <!-- overlay -->
    <div v-if="status" :class="customClass" class="opacity-25 fixed inset-0 z-40 bg-black"></div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onBeforeUnmount, ref, watch } from "vue";
import NotFound from "@/components/Widget/NotFound.vue";
import { useModal } from "~/store";

export default defineComponent({
  setup(props, { emit }) {
    const modal = useModal();
    const contentModal = ref<HTMLElement | null>(null);
    const modalContainer = ref<HTMLElement | null>(null);

    const handleClickOutside = (event: MouseEvent) => {
      if (props.status && contentModal.value && !contentModal.value.contains(event.target as Node)) {
        close();
      }
    };

    const close = () => {
      modal.beforeLink && window?.$nuxt?.$router?.push(modal.beforeLink);
      emit("close");
    };

    watch(
      () => modal.isScrollTop,
      async (newVal) => {
        if (newVal) {
          await nextTick();
          if (modalContainer.value) {
            modalContainer.value.scrollTo({ top: 0, behavior: "smooth" });
          }
          
          modal.setScrollTop(false);
        }
      }
    );

    onMounted(() => {
      document.addEventListener("mousedown", handleClickOutside);
    });

    onBeforeUnmount(() => {
      document.removeEventListener("mousedown", handleClickOutside);
    });

    return { modal, contentModal, modalContainer, close };
  },
  props: {
    isHeader: { type: Boolean, default: true },
    headClass: { type: String, default: "" },
    bodyClass: { type: String, default: "" },
    customClass: { type: String, default: "" },
    closeClass: { type: String, default: "" },
    status: { type: Boolean, default: false },
    size: { type: String, default: "full" },
    selected: {
      type: Object,
      default: {
        title: "Not Found",
        component: NotFound,
        footer: null,
      },
    },
    overflow: { type: Boolean, default: false },
  },
  methods: {
    action(val: any) {
      this.modal.Resolve(val);
    },
  },
});
</script>
