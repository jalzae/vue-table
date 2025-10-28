<template>
  <div
    @mouseleave="isFilterHovered = false"
    :class="Class ?? 'rounded-xl overflow-hidden shadow'"
  >
    <div
      v-if="title && actionSelect"
      class="flex flex-col items-start justify-between m-4 sm:flex-row sm:items-center"
    >
      <h3 :class="titleClass">{{ $t(title) }}</h3>
      <WidgetButton
        v-if="actionSelect"
        :title="actionSelect"
        trailing="chevrondown"
        variant="cancel"
        :calendar="true"
        @apply="($event) => $emit('fetch', $event)"
      />
    </div>

    <div
      v-if="isSearch || isFilter || actions"
      class="flex flex-wrap items-center justify-between m-4"
      @mouseenter="isFilterHovered = true"
    >
      <div class="flex items-center space-x-2">
        <div v-if="isSearch" class="relative">
          <input
            type="text"
            :placeholder="
              SearchPlaceholder ? $t(SearchPlaceholder) : $t('Search')
            "
            :class="[
              'pl-8 pr-4 py-[7px] border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary',
              widthClass,
            ]"
            v-model="searchQuery"
          />
          <span
            class="absolute inset-y-0 left-0 flex items-center pl-1 text-gray-500"
          >
            <WidgetIcon icon="search" />
          </span>
        </div>

        <!-- Add Filters -->
        <div class="relative inline-block" ref="filterDropdownRef">
          <div class="flex gap-2">
            <WidgetButton
              :title="$t('Filter')"
              trailing="ListFilter"
              variant="cancel"
              v-if="isFilter"
              action="openFilter"
              @openFilter="openFilter"
            />
            <button
              @click="clearFilter"
              v-if="isFilter && (!filterOption || filterOption.length > 0)"
              class="ml-2 text-sm underline text-primary"
            >
              {{ $t("Clear Filter") }}
            </button>
          </div>

          <div
            v-if="isOpenFilter"
            class="absolute left-0 z-10 w-[316px] mt-1 bg-white border border-gray-200 rounded-md shadow-lg"
          >
            <WidgetTabs
              v-if="isFilterTab"
              class="p-2"
              v-model:activeTab="activeTab"
              :tabs="[
                {
                  name: 'filter',
                  label: $t('Filter'),
                },
                {
                  name: 'saved',
                  label: $t('Saved Filters'),
                },
              ]"
            />
            <ul v-if="activeTab == 'filter'" class="py-1">
              <div v-if="filterSearch" class="relative w-full p-2">
                <input
                  type="text"
                  v-model="searchFilter"
                  :placeholder="$t('Search')"
                  class="w-full py-2 pl-10 pr-4 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"
                >
                  <WidgetIcon icon="search" />
                </span>
              </div>

              <li
                v-for="(fill, index) in filter"
                :key="index"
                class="px-4 py-2 text-sm text-gray-700"
                :class="{
                  'cursor-pointer hover:text-primary hover:bg-[#faeef0]':
                    fill.display !== 'label' && fill.display !== 'line',
                  'text-gray-500': fill.display === 'label',
                }"
              >
                <!-- Label style -->
                <template v-if="fill.display === 'label'">
                  <span class="text-sm text-gray-500 whitespace-nowrap">
                    {{ $t(fill.text) }}
                  </span>
                  <!-- Render list_child items if they exist -->
                  <ul
                    v-if="fill.list_child && fill.list_child.length > 0"
                    class="mt-1"
                  >
                    <li
                      v-for="(child, childIndex) in fill.list_child"
                      :key="childIndex"
                      @click="selectFilterChild(fill, child)"
                      class="cursor-pointer hover:text-primary hover:bg-[#faeef0]"
                      :class="child.class"
                    >
                      {{ $t(child.text) }}
                    </li>
                  </ul>
                </template>
                <template v-else-if="fill.display === 'function'">
                  <span
                    @click="$emit(fill.action, fill)"
                    class="text-sm text-gray-500 whitespace-nowrap"
                    :class="fill.class"
                  >
                    {{ $t(fill.text) }}
                  </span>
                </template>

                <!-- Line style -->
                <template v-else-if="fill.display === 'line'">
                  <div class="flex items-center">
                    <div class="flex-grow border-t border-gray-300"></div>
                    <span class="mx-2 text-xs text-gray-500 whitespace-nowrap">
                      {{ $t(fill.text) }}
                    </span>
                    <div class="flex-grow border-t border-gray-300"></div>
                  </div>
                </template>

                <!-- Dropright style -->
                <template v-else-if="fill.display === 'dropright'">
                  <div
                    @click="activeTab = fill.action"
                    class="flex items-center justify-between"
                  >
                    <span>{{ $t(fill.text) }}</span>
                    <WidgetIcon icon="chevronright" />
                  </div>
                </template>

                <!-- Default (normal) -->
                <template v-else-if="fill.display === 'custom'">
                  <div
                    @click="selectFilter(fill)"
                    class="flex items-center justify-between"
                    :class="fill.class"
                  >
                    <span
                      >{{ $t(fill.display_text) }} -
                      <span v-if="fill.Type == 'Date'" class="text-gray-400">{{
                        $t("Date_Type")
                      }}</span>
                      <span
                        v-else-if="fill.Type == 'Number'"
                        class="text-gray-400"
                        >{{ $t("Number_Type") }}</span
                      >
                      <span v-else class="text-gray-400">{{
                        $t(fill.Type)
                      }}</span>
                    </span>
                  </div>
                </template>
                <template v-else>
                  <div
                    @click="selectFilter(fill)"
                    class="flex items-center justify-between"
                    :class="fill.class"
                  >
                    <span>{{ $t(fill.text) }}</span>
                  </div>
                </template>
              </li>
            </ul>
            <div v-else-if="activeTab == 'Email'">
              <FilterEmail
                @goBack="activeTab = 'filter'"
                @selectFilter="($event) => selectFilter($event)"
              />
            </div>
            <div v-else-if="activeTab == 'WhatsApp'">
              <FilterWhatsApp
                @goBack="activeTab = 'filter'"
                @selectFilter="($event) => selectFilter($event)"
              />
            </div>
            <div v-else>
              <div class="relative w-full p-2">
                <input
                  type="text"
                  v-model="searchFilter"
                  :placeholder="$t('Search Filter Name')"
                  class="w-full py-2 pl-10 pr-4 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500"
                >
                  <WidgetIcon icon="search" />
                </span>
              </div>
              <WidgetEmpty
                v-if="savedFilter.length == 0"
                :title="$t(emptyPage['filter'].title)"
                :text="$t(emptyPage['filter'].text)"
                :img="emptyPage['filter'].img"
                :Button="emptyPage['filter'].Button"
              />
              <ul class="py-1">
                <li
                  v-for="(filter, index) in savedFilter"
                  :key="index"
                  @click="!filter.label ? selectFilter(filter, true) : null"
                  @mouseenter="showTooltip($event, filter, index)"
                  @mouseleave="hideTooltip(index)"
                  class="relative px-4 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100"
                  :ref="
                    (el) => {
                      if (el) filterItemRefs[index] = el as HTMLElement;
                    }
                  "
                >
                  <!-- Filter Name -->
                  <span :class="filter.class">
                    {{ $t(filter.filter_name) }}
                  </span>
                </li>
              </ul>

              <!-- Teleported Tooltips -->
              <Teleport to="body">
                <div
                  v-if="
                    activeTooltip !== null &&
                    savedFilter[activeTooltip] &&
                    savedFilter[activeTooltip].applied_filters &&
                    savedFilter[activeTooltip].applied_filters.length > 0
                  "
                  :style="{
                    position: 'fixed',
                    top: tooltipPosition.top + 'px',
                    left: tooltipPosition.left + 'px',
                    transform: 'translateX(-50%)',
                    zIndex: 9999,
                  }"
                  class="max-w-xs px-3 py-2 text-xs text-white bg-black rounded-md shadow-lg w-max pointer-events-none"
                >
                  <div
                    v-for="(af, i) in savedFilter[activeTooltip]
                      .applied_filters"
                    :key="i"
                    class="mb-1 last:mb-0"
                    v-html="$helper.renderTooltipFilterItem(af)"
                  />
                </div>
              </Teleport>
            </div>
          </div>
        </div>

        <div v-if="filterAction" class="flex gap-2">
          <WidgetSelectList
            v-for="(item, index) in filterAction"
            :key="index"
            v-model="item.value"
            :list="item.list"
            :empty-label="item.emptyLabel ?? $t('No Selected')"
            :selectAll="false"
            :isSearch="false"
            @actionApply="$emit(item.action)"
            :class="item.class"
            :classHoverItem="item.classHoverItem"
          />
        </div>
      </div>

      <div class="flex items-center mt-2 sm:mt-0">
        <Button
          @click="openSaveFilter"
          v-if="
            isFilter && (!filterOption || filterOption.length > 0) && isSaveTab
          "
          variant="cancel"
          class="mr-2 text-right text-gray-700"
        >
          {{ $t("Save Filter") }}
          <WidgetIcon icon="save" class="ml-2" Class="text-black" />
        </Button>
        <div v-if="actions.length > 0" class="flex gap-2">
          <div v-for="item in actions" :key="item.action" class="relative">
            <Button
              v-if="item.type == 'button'"
              @click="$emit(item.action)"
              :variant="item.variant"
              :class="item.class"
              data-dropdown-toggle
              >{{ $t(item.text) }}
              <WidgetIcon v-if="item.icon" :icon="item.icon" class="ml-2" />
            </Button>

            <WidgetButtonDropDown
              v-if="item.open"
              @toggleDropdown="$emit('toggleDropdown')"
              @action="action"
              :list="item.list"
              Class="absolute right-0 mt-2 bg-white rounded-lg shadow whitespace-nowrap z-10"
              :loop="true"
            />
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="isFilter && (!filterOption || filterOption.length > 0)"
      class="px-4 py-2 mb-2 border-t"
      @mouseenter="isFilterHovered = true"
    >
      <div class="flex flex-wrap justify-start gap-2">
        <WidgetTableFilter
          v-for="(item, iFilter) in filtersIncluded"
          :index="iFilter"
          :key="iFilter"
          :title="$t(item.text)"
          :display_text="item.display_text"
          :type="item.type"
          @removeFilter="removeFilter"
          :isSearch="item.isSearch"
          :placeSearch="item.placeSearch"
          :list="getList(item.key, item.type, item.list)"
          :label="item.label ?? ''"
          :fieldKey="item.key"
          @update:include="(val) => { updateFilterInclude(item); }"
          :include="item.include"
          :items="item.items"
          :operator="item.operator"
          @update:operator="(val) => { item.operator = val; }"
          @submitData="(val) => setFilterByReference(item, val)"
          :toggle="item.toggle"
          :isShow="isFilterHovered"
          :isOpen="openFilterIndex === iFilter"
          @toggleOpen="toggleFilterOpen(iFilter)"
          @fetch="(keyword) => onKeywordSearch(keyword, item.key, contactType)"
          :ref="
            (el) => {
              if (el) tableFilterRefs[iFilter] = el as HTMLElement;
            }
          "
        />
      </div>
      <div
        v-if="filtersExcluded.length > 0"
        class="flex flex-wrap justify-start gap-2"
        :class="{ 'mt-2': filtersIncluded.length > 0 }"
      >
        <WidgetTableFilter
          v-for="(item, iFilter) in filtersExcluded"
          :index="iFilter"
          :key="iFilter"
          :title="$t(item.text)"
          :display_text="item.display_text"
          :type="item.type"
          @removeFilter="removeFilter"
          :isSearch="item.isSearch"
          :placeSearch="item.placeSearch"
          :list="getList(item.key, item.type, item.list)"
          :label="item.label ?? ''"
          :fieldKey="item.key"
          @update:include="(val) => { updateFilterInclude(item); }"
          :include="item.include"
          :items="item.items"
          :operator="item.operator"
          @update:operator="(val) => { item.operator = val; }"
          @submitData="(val) => setFilterByReference(item, val)"
          :isShow="isFilterHovered"
          :isOpen="openFilterIndex === iFilter + filtersIncluded.length"
          @toggleOpen="toggleFilterOpen(iFilter + filtersIncluded.length)"
          @fetch="(keyword) => onKeywordSearch(keyword, item.key, contactType)"
          :ref="
            (el) => {
              if (el)
                tableFilterRefs[iFilter + filtersIncluded.length] =
                  el as HTMLElement;
            }
          "
        />
      </div>
    </div>

    <div
      :class="[
        ClassTable,
        rounded ? 'rounded-xl overflow-hidden' : '',
        overflow ? 'overflow-auto' : '',
      ]"
    >
      <table class="min-w-full">
        <thead v-if="isHeader" class="h-12 text-sm text-white bg-primary">
          <tr>
            <th
              v-for="(col, i) in format.header"
              :key="col.name"
              class="px-4 py-2 font-semibold text-left cursor-pointer text-md whitespace-nowrap"
              @click="toggleSort(col, i)"
            >
              <div class="flex items-center justify-between w-full gap-2">
                <div>
                  <span>{{
                    $t(col.name == "Number" ? `table_${col.name}` : col.name)
                  }}</span>
                  <p
                    v-if="col.sub"
                    :class="col.subClass ? col.subClass : 'text-gray-400'"
                  >
                    {{ $t(col.sub) }}
                  </p>
                </div>
                <div v-if="col.sort">
                  <WidgetIcon
                    v-if="col.sort == 'all'"
                    icon="arrowupdown"
                    class="small-icon"
                  />
                  <WidgetIcon
                    v-else-if="col.sort == 'asc'"
                    icon="arrowup"
                    class="small-icon"
                  />
                  <WidgetIcon
                    v-else-if="col.sort == 'desc'"
                    icon="arrowdown"
                    class="small-icon"
                  />
                </div>
              </div>
            </th>
            <th v-if="format.action && format.action.length > 0"></th>
            <th v-if="format.actionList"></th>
          </tr>
        </thead>
        <tbody
          class="bg-white border border-t border-gray-200 divide-y divide-gray-200"
        >
          <tr v-if="list.length == 0 && loader == false">
            <td
              v-if="empty != ''"
              class="px-4 py-3 text-sm text-center text-gray-800"
              colspan="100%"
            >
              <WidgetEmpty
                :title="emptyPage[empty]?.title ?? ''"
                :text="emptyPage[empty]?.text ?? ''"
                :img="emptyPage[empty]?.img || ''"
                :Button="emptyPage[empty].Button"
                :action="emptyPage[empty].action"
                :Class="emptyPage[empty].class"
              />
            </td>
            <td
              v-else
              class="px-4 py-3 text-sm text-center text-gray-800"
              colspan="100%"
            >
              {{ $t("No data") }}
            </td>
          </tr>
          <tr v-if="loader" class="w-full">
            <td
              class="px-4 py-3 text-sm text-center text-gray-800"
              colspan="100%"
            >
              <WidgetCircular />
            </td>
          </tr>
          <tr
            v-else
            v-for="(item, index) in list"
            :key="index"
            class="hover:bg-gray-100"
          >
            <td
              v-for="col in format.body"
              :key="col.model"
              class="px-4 py-3 text-sm text-gray-800"
              :class="[
                col.class,
                col.tooltip ? 'overflow-visible relative' : '',
              ]"
            >
              <div
                @click="$emit(actionRow, item[model])"
                v-if="col.type == 'list'"
              >
                <p
                  v-for="i in col.display"
                  :key="i.model"
                  :class="i.span"
                  @click="$emit(col.action, item)"
                >
                  <span :class="i.classLeading">{{ i.textLeading }}</span>
                  <a v-if="i.link" :href="i.link" target="__blank" :class="i.class ? i.class : item[i.class_custom]"
                    >{{ i.text }} {{ item[i.model] }}</a
                  >
                  <span v-else :class="i.class ? i.class : item[i.class_custom]"
                    >{{ i.text }} {{ item[i.model] }}</span
                  >
                  <span :class="i.classTrailing">{{ i.textTrailing }}</span>
                </p>
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'increment'"
              >
                <span class="text-black">
                  {{
                    (tableStore.currentPage - 1) * tableStore.perPage +
                    index +
                    1
                  }}</span
                >
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'stringArr'"
              >
                <span>{{ item[col.model].join(", ") }}</span>
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'image'"
              >
                <img :alt="item[col.model]" :src="item[col.model]" />
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'lang'"
              >
                {{ getLang(item[col.model]) }}
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'bool'"
              >
                {{
                  item[col.model]
                    ? ($t(col.true) ?? "-")
                    : ($t(col.false) ?? "-")
                }}
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'datetime'"
              >
                {{ displayDate(item[col.model]) }}
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'date'"
              >
                {{ displayDate(item[col.model], "date") }}
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'html'"
                v-html="
                  item.prefix
                    ? withPrefixBlock(item.forms.lang, ' ' + item[col.model])
                    : item[col.model]
                "
                :class="col.class"
              ></div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'number'"
                :class="col.class"
              >
                {{ $helper.formatNumber(item[col.model]) ?? 0 }}
              </div>
              <div
                @click="$emit(actionRow, item[model])"
                v-else-if="col.type == 'decimal'"
                :class="col.class"
              >
                {{ $helper.formatDecimal(item[col.model]) ?? 0 }} €
              </div>
              <div v-else-if="col.type == 'form'" :class="col.class">
                <WidgetForm
                  :form="col.form"
                  :selected="item[col.forms]"
                  :hiden="true"
                />
              </div>
              <div v-else-if="col.type == 'custom'" :class="col.class">
                <div v-if="item.isForm">
                  <WidgetForm
                    :form="col.form"
                    :selected="item.forms"
                    actionCancel="changeType"
                    submitname="Create"
                    @changeType="$emit('changeType', { index })"
                    :isCancel="true"
                    action="submitType"
                    @submitType="
                      $emit('submitType', { index, value: item.forms })
                    "
                  />
                </div>
                <div v-else class="relative overflow-visible">
                  <button
                    @click="toggleCustomDropdown(item, col)"
                    class="inline-flex items-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 outline-none w-full justify-between"
                    type="button"
                  >
                    <span
                      v-if="item[col.model] && item[col.model].includes('-')"
                    >
                      {{ item[col.model].split("-")[0].trim() }}
                      <span class="text-gray-500">
                        - {{ item[col.model].split("-")[1].trim() }}
                      </span>
                    </span>
                    <span v-else>
                      {{ item[col.model] }}
                    </span>
                    <WidgetIcon
                      :icon="item[col.open] ? 'chevronup' : 'chevrondown'"
                    />
                  </button>
                  <div
                    v-if="item.forms.type == 'phone number'"
                    class="relative inline-block w-full"
                  >
                    <!-- Trigger button -->
                    <button
                      type="button"
                      @click="item.forms.open = !item.forms.open"
                      class="inline-flex items-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 outline-none w-full justify-between"
                    >
                      <!-- Selected value -->
                      <span v-if="item.forms.lang">
                        <span
                          >{{
                            lang.find((l) => l.code === item.forms.lang)
                              ?.country
                          }}:
                        </span>
                        <span class="text-gray-500">{{ item.forms.lang }}</span>
                      </span>
                      <span v-else class="text-gray-400">{{
                        $t("Select Country")
                      }}</span>

                      <WidgetIcon
                        :icon="item.forms.open ? 'chevronup' : 'chevrondown'"
                      />
                    </button>

                    <!-- Dropdown menu -->
                    <div
                      v-if="item.forms.open"
                      class="absolute z-10 w-full mt-1 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg max-h-60"
                    >
                      <div
                        v-for="langItem in lang"
                        :key="langItem.code"
                        @click="
                          item.forms.lang = langItem.code;
                          item.forms.open = false;
                        "
                        class="px-4 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        :class="
                          item.forms.lang === langItem.code
                            ? 'bg-accent text-accent-foreground'
                            : ''
                        "
                      >
                        {{ langItem.country }}
                      </div>
                    </div>
                  </div>

                  <div
                    v-if="item[col.open]"
                    :ref="
                      (el) => {
                        if (el)
                          customDropdownRefs[getIndex(item, col)] =
                            el as HTMLElement;
                      }
                    "
                    class="absolute left-0 z-10 p-2 mt-2 bg-white border border-gray-200 rounded-md shadow-lg top-full w-max"
                    @mouseleave="item[col.open] = false"
                  >
                    <WidgetFilterCustom
                      @apply="
                        ($emit(col.action, {
                          index,
                          model: col.model,
                          val: $event,
                          item,
                        }),
                        (item[col.open] = false))
                      "
                      :isSearch="true"
                      :searchPlacholder="$t('Search')"
                      :list="col.list"
                      @changeType="
                        ($emit('changeType', { index }),
                        (item[col.open] = false))
                      "
                    />
                  </div>
                </div>
              </div>
              <span
                @click="$emit(actionRow, item[model])"
                :class="col.rowclass"
                v-else
              >
                {{ item[col.model] ?? "-" }}</span
              >
              <div>
                <div class="relative inline-block group">
                  <div
                    class="z-50 text-sm text-white group-hover:block whitespace-nowrap"
                  ></div>
                </div>
              </div>
            </td>
            <td v-if="format.action && format.action.length > 0">
              <template v-for="act in format.action" :key="act.action">
                <!-- if act.variant is none, render raw <button> -->
                <button
                  v-if="act.variant === 'none'"
                  :class="['btn', act.class]"
                  @click="$emit(act.action, item[act.model])"
                >
                  <WidgetIcon :icon="act.icon" /> {{ act.text }}
                </button>

                <!-- otherwise, use shadcn Button -->
                <Button
                  v-else
                  :class="['btn', act.class]"
                  :variant="act.variant"
                  @click="$emit(act.action, item)"
                >
                  <WidgetIcon :icon="act.icon" /> {{ act.text }}
                </Button>
              </template>
            </td>
            <td v-if="format.actionList && format.actionList.length > 0">
              <div class="relative inline-block text-left"></div>
              <button
                style="margin: 10px !important"
                class="btn"
                @click="toggleDropdown(index)"
                :aria-expanded="isDropdownOpen === index ? true : false"
                data-dropdown-toggle
              >
                <WidgetIcon icon="elipsisvertical" class="text-black" />
              </button>

              <div
                v-if="isDropdownOpen === index"
                :ref="
                  (el) => {
                    if (el) actionDropdownRefs[index] = el as HTMLElement;
                  }
                "
                class="absolute z-10 inline-block mt-12 bg-white border border-gray-200 rounded-lg shadow-md right-5"
              >
                <ul class="whitespace-nowrap">
                  <li
                    v-for="items in format.actionList"
                    :key="items.action"
                    class="w-full hover:bg-gray-100"
                    :class="items.class ?? 'p-0.5'"
                    @click="$emit(items.action, item[items.model])"
                  >
                    <button
                      :disabled="items.disabled"
                      class="flex w-full p-2 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <WidgetIcon
                        v-if="items.icon"
                        :icon="items.icon"
                        class="mr-2"
                      />
                      <p>{{ $t(items.text) }}</p>
                    </button>
                  </li>
                </ul>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="isPaging && list.length > 0" class="p-6">
      <WidgetPagination
        :Items="title_table || id || 'Contacts'"
        :ItensEnd="endId ?? id"
        :total="tableStore.totalPage"
        :initialPage="tableStore.currentPage"
        :initialItemsPerPage="tableStore.perPage"
        @pageChange="fetch"
      />
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent, type PropType, ref } from "vue";
import type { buttonAction, filterActions, filters } from "~/model/format";
import { useTable, useLoading } from "~/store";
import FilterEmail from "@/components/Widget/Filter/Email.vue";
import FilterWhatsApp from "@/components/Widget/Filter/WhatsApp.vue";
import api from "~/api/index";
import { onClickOutside } from "@vueuse/core";
export default defineComponent({
  components: {
    FilterEmail,
    FilterWhatsApp,
  },
  mixins: [api],
  setup() {
    const tableStore = useTable();
    const loading = useLoading();

    // Create refs for dropdown elements
    const filterDropdownRef = ref<HTMLElement | null>(null);
    const actionDropdownRefs = ref<(HTMLElement | null)[]>([]);
    const customDropdownRefs = ref<(HTMLElement | null)[]>([]);
    const tableFilterRefs = ref<(HTMLElement | null)[]>([]);
    const filterItemRefs = ref<(HTMLElement | null)[]>([]);

    const closeFilterDropdown = ref<() => void>(() => {});

    return {
      tableStore,
      loading,
      filterDropdownRef,
      actionDropdownRefs,
      customDropdownRefs,
      tableFilterRefs,
      filterItemRefs,
      closeFilterDropdown,
    };
  },

  mounted() {
    onClickOutside(this.$refs.filterDropdownRef as HTMLElement, (event) => {
      this.isOpenFilter = false;
    });

    // Clear filters if coming from a different page
    if (this.pageName) {
      this.tableStore.clearFilterIfNotPage(this.pageName);
    }

    // Restore saved filters from store only if they belong to this page
    if (
      this.pageName &&
      this.tableStore.filterPage === this.pageName &&
      this.tableStore.savedFilter &&
      this.tableStore.savedFilter.length > 0
    ) {
      this.filterOption = this.tableStore.savedFilter;
    }
  },

  props: {
    format: {
      type: Object,
      required: true,
    },
    list: {
      type: Object,
      default: [],
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    isFilter: {
      type: Boolean,
      default: false,
    },
    actions: {
      type: Array as PropType<buttonAction[]>,
      default: [],
    },
    isPaging: {
      type: Boolean,
      default: false,
    },
    isHeader: {
      type: Boolean,
      default: true,
    },
    filterAction: {
      type: Array as PropType<filterActions[]>,
      default: [],
    },
    Class: { type: String, default: "" },
    ClassTable: { type: String, default: "" },
    SearchPlaceholder: { type: String, default: "Search" },
    title: { type: String, default: "" },
    title_table: { type: String, default: "" },
    actionSelect: { type: String, default: "" },
    actionSelectOptions: { type: Object as any, default: [] },
    id: {
      type: String,
      default: "",
    },
    endId: {
      type: String,
    },
    model: {
      type: String,
      default: "",
    },
    actionRow: {
      type: String,
      default: "",
    },
    empty: {
      type: String,
      default: "",
    },
    titleClass: {
      type: String,
      default: "",
    },
    rounded: {
      type: Boolean,
      default: false,
    },
    isFilterTab: {
      type: Boolean,
      default: true,
    },
    isSaveTab: {
      type: Boolean,
      default: true,
    },
    overflow: {
      type: Boolean,
      default: true,
    },
    filterSearch: {
      type: Boolean,
      default: false,
    },
    searchWidth: {
      type: [String, Number],
      default: "md",
    },
    contactType: {
      type: String,
      default: "",
    },
    startTextPagination: {
      type: String,
      default: "",
    },
    endTextPagination: {
      type: String,
      default: "",
    },
    pageName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      isDropdownOpen: false as any,
      isOpenFilter: false,
      filterOption: [],
      activeTab: "filter",
      emptyPage: {
        contact: {
          img: "/empty/contact.png",
          Button: false,
          title: this.$t("No contacts found"),
          text: this.$t("You havent added or imported any contacts yet"),
          action: "add-contacts",
        },
        auditlog: {
          img: "/empty/contact.png",
          Button: false,
          title: this.$t("No data"),
          //text: this.$t("You havent added or imported any contacts yet"),
          //action: "add-contacts",
        },
        filter: {
          img: "/empty/filter.png",
          Button: false,
          title: this.$t("No saved filter yet"),
          text: this.$t(
            "You havent saved any filters yet Once you do theyll show up here"
          ),
        },
        export: {
          img: "/empty/Export.png",
          Button: false,
          title: this.$t("No export yet"),
          text: this.$t(
            "No exports yet. Once you export contact data, it will be listed here."
          ),
        },
        search: {
          img: "/empty/Search.png",
          Button: false,
          title: this.$t("No result found"),
          text: this.$t("Adjust your filters and try again."),
        },
        emailCampaign: {
          img: "/empty/no-campaign.png",
          Button: false,
          title: this.$t("No Campaigns to show"),
          // text: "Adjust your filters and try again.",
          class: "text-lg text-gray-500",
        },
      },
      searchQuery: "",
      searchFilter: "",
      debounceTimeout: null,
      filterSelected: [],
      lang: [
        {
          country: "German",
          code: "+49",
          flag: "de",
          icon: "https://flagcdn.com/w40/de.png",
        },
        {
          country: "French",
          code: "+33",
          flag: "fr",
          icon: "https://flagcdn.com/w40/fr.png",
        },
        {
          country: "UK",
          code: "+44",
          flag: "gb",
          icon: "https://flagcdn.com/w40/gb.png",
        },
      ],
      isFilterHovered: false,
      openFilterIndex: null as number | null,
      activeTooltip: null as number | null,
      tooltipPosition: { top: 0, left: 0 },
    };
  },
  watch: {
    searchQuery() {
      this.debounceSearch();
    },
    searchFilter() {
      this.debounceSearchFilter();
    },
  },
  methods: {
    updateFilterInclude(item: any) {
      // Toggle the include/exclude state while preserving the items
      item.include = !item.include;

      // Save to store
      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }

      // Fetch with the updated filter
      this.$emit('fetch', { page: 1, per_page: this.tableStore.perPage });
    },
    withPrefixBlock(code: string, html: string) {
      // original
      const original = html;

      // prefixed (+49 added, with space after code)
      const prefixed = html.replaceAll("<p>", "<p>" + (code ?? "") + " ");

      // return combined block
      return `
      <div class="flex flex-row items-center gap-4">
        <div>${original}</div>
        <div style="text-align:center; font-weight:bold;">→</div>
        <div class="text-gray-500">${prefixed}</div>
      </div>
  `;
    },
    getList(
      key: string,
      type: string,
      list: any[],
      contactType?: string
    ): string[] {
      if (type == "list") {
        if (key == "subscription") {
          return ["Email Subscribers", "WhatsApp Subscribers"];
        } else if (list.length > 0) {
          return list;
        } else {
          // Get list based on contact type from store
          const storeList = this.tableStore.list ?? [];
          if (contactType && this.tableStore[key]) {
            return this.tableStore[key];
          }
          return storeList;
        }
      } else {
        return [];
      }
    },
    clearFilter() {
      this.filterOption = [];
      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }
      this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
    },
    setFilter(index: number, data: any) {
      this.filterOption[index].items = data;
      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }
      this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
    },
    setFilterByReference(filter: any, data: any) {
      // Find the filter in the filterOption array by reference and update its items
      const index = this.filterOption.indexOf(filter);
      if (index !== -1) {
        this.filterOption[index].items = data;
        if (this.pageName) {
          this.tableStore.setFilterForPage(this.pageName, this.filterOption);
        } else {
          this.tableStore.savedFilter = this.filterOption;
        }
        this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
      }
    },
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("search", this.searchQuery);
      }, 500);
    },
    debounceSearchFilter() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("searchFilter", this.searchFilter);
      }, 500);
    },
    async fetch(data) {
      await this.$emit("fetch", data);
    },
    toggleSort(col: any, i: number) {
      if (col.sort) {
        let newSortValue;

        if (col.sort === "all") {
          newSortValue = "asc";
        } else if (col.sort === "asc") {
          newSortValue = "desc";
        } else if (col.sort === "desc") {
          newSortValue = "asc";
        }
        this.$emit("update:format", {
          i,
          model: col.model,
          sort: newSortValue,
        });

        this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
      }
    },
    toggleDropdown(index: any) {
      if (this.isDropdownOpen === index) {
        this.isDropdownOpen = null;
      } else {
        this.isDropdownOpen = index;
        // Add click outside listener for this specific dropdown
        this.$nextTick(() => {
          const dropdownElement = this.actionDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              const target = event.target as HTMLElement;
              // Check if click is outside dropdown and not on the toggle button
              if (
                !dropdownElement.contains(target) &&
                !target.closest("[data-dropdown-toggle]")
              ) {
                this.isDropdownOpen = null;
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      }
    },
    toggleCustomDropdown(item: any, col: any) {
      // Toggle the dropdown
      item[col.open] = !item[col.open];

      if (item[col.open]) {
        // Add click outside listener for this specific dropdown
        this.$nextTick(() => {
          const index = this.getIndex(item, col);
          const dropdownElement = this.customDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              if (!dropdownElement.contains(event.target as Node)) {
                item[col.open] = false;
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      }
    },
    closeDropdown(index) {
      if (this.isDropdownOpen === index) {
        this.isDropdownOpen = null;
      }
    },
    selectFilter(filter: any, fromData: boolean = false) {
      if (fromData) {
        const filterName = filter.filter_name;
        this.tableStore.filterName = filterName;
      }
      const Filter = !fromData ? filter : filter.applied_filters;

      if (!fromData) {
        const filterCopy = JSON.parse(JSON.stringify(Filter));
        filterCopy.include = true;
        filterCopy.items = [];
        this.filterOption.push(filterCopy);
      } else {
        this.filterOption = Filter;
        if (this.pageName) {
          this.tableStore.setFilterForPage(this.pageName, Filter);
        } else {
          this.tableStore.savedFilter = Filter;
        }
      }

      if (fromData) {
        this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
      }

      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }

      this.isOpenFilter = false;
    },
    selectFilterChild(parentFilter: any, childFilter: any) {
      // Find if parent filter already exists in filterOption
      const existingFilterIndex = this.filterOption.findIndex(
        (f) => f.key === parentFilter.key
      );

      if (existingFilterIndex !== -1) {
        // Parent filter exists, update its items
        const existingFilter = this.filterOption[existingFilterIndex];
        const childValue = childFilter.text || childFilter.key;

        if (!existingFilter.items.includes(childValue)) {
          existingFilter.items.push(childValue);
        }
      } else {
        // Parent filter doesn't exist, create it with the child item
        const filterCopy = JSON.parse(JSON.stringify(parentFilter));
        filterCopy.include = true;
        filterCopy.items = [childFilter.text || childFilter.key];
        // Remove list_child from the copy to avoid duplication
        delete filterCopy.list_child;
        this.filterOption.push(filterCopy);
      }

      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }
      this.isOpenFilter = false;

      // Trigger fetch to apply the filter
      this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
    },
    removeFilter(index: number) {
      this.filterOption.splice(index, 1);
      if (this.pageName) {
        this.tableStore.setFilterForPage(this.pageName, this.filterOption);
      } else {
        this.tableStore.savedFilter = this.filterOption;
      }
      this.$emit("fetch", { page: 1, per_page: this.tableStore.perPage });
    },
    openFilter() {
      try {
        this.isOpenFilter = !this.isOpenFilter;

        if (this.isOpenFilter) {
          this.openFilterIndex = null;
        }
      } catch (e) {
        if (this.getDev()) console.log("err", e);
      }
    },

    displayDate(date: string, type = "year") {
      if (!date) return "-";
      const d = new Date(date);

      const pad = (n: number): string => n.toString().padStart(2, "0");

      const day = pad(d.getDate());
      const month = pad(d.getMonth() + 1);
      const year = d.getFullYear();

      const hours = pad(d.getHours());
      const minutes = pad(d.getMinutes());

      return type == "year"
        ? `${day}.${month}.${year} ${hours}:${minutes}`
        : `${day}.${month}.${year}`;
    },
    getLang(lang: string) {
      switch (lang) {
        case "en":
          return "English";
        case "de":
          return "German";
        case "fr":
          return "French";
        case "es":
          return "Spanish";
        default:
          return "";
      }
    },
    async openSaveFilter() {
      const result = await this.$helper.showModal("SaveNewFilter");

      if (result.action == "submit") {
        this.$emit("saveFilter", result.data.name);
      }
    },
    action(action: string) {
      this.$emit(action);
    },
    toggleFilterOpen(index: number) {
      const wasOpening = this.openFilterIndex !== index;
      const newIndex = this.openFilterIndex === index ? null : index;
      this.openFilterIndex = newIndex;

      if (wasOpening && newIndex === index) {
        const allFilters = [...this.filtersIncluded, ...this.filtersExcluded];
        const filterItem = allFilters[index];

        if (
          filterItem &&
          filterItem.type === "list" &&
          filterItem.isSearch &&
          filterItem.key
        ) {
          this.onKeywordSearch("", filterItem.key, this.contactType);
        }
      }

      if (newIndex !== null) {
        this.$nextTick(() => {
          const filterElement = this.tableFilterRefs[newIndex];
          if (filterElement) {
            const handler = (event: MouseEvent) => {};
            document.addEventListener("mousedown", handler);
          }
        });
      }

      this.isOpenFilter = false;
    },
    getIndex(item: any, col: any) {
      // Create a unique index based on item and column
      const itemIndex = this.list.indexOf(item);
      const colIndex = this.format.body.indexOf(col);
      return itemIndex * this.format.body.length + colIndex;
    },
    async onKeywordSearch(
      keyword: string,
      fieldKey: string,
      contactType?: string
    ) {
      try {
        if (!fieldKey) return;
        const term = (keyword || "").trim();

        // Use the same API structure as TableFilter with contact type consideration
        const route = {
          allFilter: {
            method: "GET",
            url: "/api/v1/datahub/contact/data-filter/:type/:column?search=:search",
            params: {
              column: fieldKey,
              search: term,
              type: this.route.allFilter.params.type,
            },
          },
        };

        // Make API call similar to TableFilter using the mixin
        const res = await this.sendRequest(route.allFilter as any);

        if (res.status) {
          this.tableStore.list = res.data.map((e: any) => ({
            label: e,
            value: e,
          }));

          // Update the specific field list in store based on contact type
          if (contactType && fieldKey) {
            this.tableStore.list = res.data;
          }
        }
      } catch (e) {}
    },
    showTooltip(event: MouseEvent, filter: any, index: number) {
      if (!filter.applied_filters || !filter.applied_filters.length) return;

      const target = event.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();

      // Position tooltip below the element
      this.tooltipPosition = {
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2,
      };

      this.activeTooltip = index;
    },
    hideTooltip(index: number) {
      if (this.activeTooltip === index) {
        this.activeTooltip = null;
      }
    },
  },
  computed: {
    filter(): filters[] {
      return this.tableStore.filter ?? [];
    },
    savedFilter() {
      return this.tableStore.listFilter ?? [];
    },
    loader(): boolean {
      return this.loading.table ?? false;
    },
    filtersIncluded() {
      return this.filterOption
        ? this.filterOption.filter((f) => f.include)
        : [];
    },
    filtersExcluded() {
      return this.filterOption
        ? this.filterOption.filter((f) => f.include == false)
        : [];
    },
    widthClass() {
      if (typeof this.searchWidth == "number")
        return `min-w-[${this.searchWidth}px]`;
      switch (this.searchWidth) {
        case "sm":
          return "w-40"; // 160px
        case "md":
          return "w-64"; // 256px
        case "lg":
          return "w-80"; // 320px
        case "2lg":
          return "w-[365px]"; // 320px
        case "xl":
          return "w-[28rem]"; // 448px
        case "2xl":
          return "w-[460px]"; // 448px
        case "full":
          return "w-full";
        default:
          return "w-64";
      }
    },
  },
});
</script>

<style scoped>
.small-icon {
  width: 16px;
  height: 16px;
}
</style>
