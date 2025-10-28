<template>
    <div class="bg-[#1E2842] rounded-lg shadow-md flex flex-col h-full">
      <div class="flex-grow p-6">
        <div
          class="flex items-center"
          :class="isTrailing ? 'justify-between' : ''"
        >
          <div
            v-if="isIcon"
            :class="`rounded-full p-2 w-10 h-10 relative ${iconBgColor}`"
          >
            <WidgetIcon
              :icon="icon"
              :class="Class ? Class : 'text-primary'"
              :color="color ?? 'text-white'"
            />
          </div>
          <h3
            v-if="title"
            :class="isIcon ? 'ml-3' : ''"
            class="font-medium text-gray-300 leading-tight"
          >
            {{ $t(title) }}
          </h3>
  
          <div class="relative">
            <WidgetIcon
              class="cursor-pointer"
              v-if="isTrailing"
              :icon="trailing.icon"
              :class="trailing.class ? trailing.class : 'text-primary'"
              :color="trailing.color ?? 'text-white'"
              :tooltip="iconTooltip"
              @mouseover="!isTipsShow ? (isTipsShow = true) : null"
              @mouseleave="isTipsShow = false"
            />
            <div
              v-if="isTipsShow"
              class="absolute  -translate-x-1/2 top-full mt-2 group-hover:block w-[200px] bg-black text-white text-xs rounded-lg px-2 py-1 text-left z-50 left-[-25px]"
            >
              {{ $t(iconTooltip) }}
            </div>
          </div>
        </div>
  
        <p
          class="text-4xl text-[32px] font-bold text-white pt-2"
          :class="textCount ? 'justify-between items-center flex' : ''"
        >
          <span
            v-if="textCount"
            class="gap-2 text-base font-medium text-gray-300"
            :class="textIcon ? 'flex items-center' : ''"
          >
            <div :class="textIconClass ? textIconClass : ''">
              <WidgetIcon v-if="textIcon" :icon="textIcon" />
            </div>
            <span class="text-[#C9C9C9] text-sm">{{ $t(textCount) }} </span>
          </span>
          <span>{{ count }}</span>
          <span v-if="subText" class="ml-1 text-sm" v-html="subText"></span>
        </p>
        <div v-html="vhtml"></div>
      </div>
      <div v-if="isLine" class="border-t border-white"></div>
  
      <div v-if="isRoute" class="flex justify-end px-6 pb-4 mt-4">
        <NuxtLink
          :to=$localePath(viewLink)
          class="text-gray-300 transition-colors text-md hover:text-white"
        >
          {{ $t(titleLink) }}
        </NuxtLink>
      </div>
    </div>
  </template>
  <script lang="ts">
  import { defineComponent, computed, type PropType } from "vue";
  import {
    Calendar,
    Mail,
    MessageSquare,
    User,
    Users,
    Briefcase,
    Box,
    MessageCircle,
  } from "lucide-vue-next";
  import type { IconName } from "~/lib/iconmap";
  import type { cardTrailing } from "~/model/card";
  
  export default defineComponent({
    name: "DataCardCustom",
    props: {
      type: {
        type: String,
      },
      title: {
        type: String,
        required: false,
      },
      iconTooltip: {
        type: String,
        default: null,
      },
      icon: {
        type: String as PropType<IconName>,
        required: false,
      },
      textIcon: {
        type: String as PropType<IconName>,
        required: false,
      },
      textIconClass: {
        type: String,
        default: "",
      },
      textCount: {
        type: String,
        default: "",
      },
      count: {
        type: Number,
        required: true,
      },
      viewLink: {
        type: String,
        default: "#",
      },
      titleLink: {
        type: String,
        default: "View Data",
      },
      vhtml: {
        type: String,
      },
      subText: {
        type: String,
      },
      isLine: {
        type: Boolean,
        default: true,
      },
      isRoute: {
        type: Boolean,
        default: true,
      },
      isIcon: {
        type: Boolean,
        default: true,
      },
      isTrailing: {
        type: Boolean,
        default: false,
      },
      trailing: {
        type: Object as PropType<cardTrailing>,
        default: null,
      },
      Class: {
        type: String,
        default: "",
      },
      color: {
        type: String,
        default: "",
      },
    },
    setup(props) {
      const iconMap = {
        active: Calendar,
        email: Mail,
        whatsapp: MessageSquare,
        user: User,
        users: Users,
        briefcase: Briefcase,
        box: Box,
        messageCircle: MessageCircle,
      };
  
      const colorMap = {
        default: "bg-[#FEC84B]",
        active: "bg-red-500",
        email: "bg-amber-500",
        whatsapp: "bg-green-500",
      };
  
      const iconBgColor = computed(
        () => colorMap[props.type] || colorMap.default
      );
  
      return {
        iconBgColor,
        title: computed(() => props.title),
        count: computed(() => props.count),
        viewLink: computed(() => props.viewLink),
      };
    },
    data() {
      return {
        isTipsShow: false,
      };
    },
  });
  </script>
  
  <style scoped>
  .bg-navy-900 {
    background-color: #111827;
  }
  /* All tooltip styles have been moved to WidgetIcon.vue */
  </style>
  