<template>
  <form method="post" @submit.prevent="submit" class="pr-4" :class="formClass">
    <p
      v-if="title"
      :class="titleClass ? titleClass : 'text-xl text-gray-900 font-bold'"
    >
      {{ $t(title) }}
    </p>

    <div
      v-for="(item, indexForm) in form"
      :key="item.model"
      :class="itemClass"
      class="form-group mb-4"
    >
      <div :class="item.class">
        <label
          v-if="item.type != 'bool'"
          :class="
            item.labelClass ? item.labelClass : 'text-gray-700 text-[14px]'
          "
          >{{ item.label ? $t(item.label) : "" }}
          <span v-if="item.required" class="text-red-500">*</span></label
        >
        <p v-if="item.subtitle" class="text-sm text-gray-500">
          {{ item.subtitle ? $t(item.subtitle) : "" }}
        </p>
        <div v-if="item.type == 'text'">
          <div class="relative">
            <input
              type="text"
              :class="[
                item.class ??
                  'custom-input border rounded outline-none p-2 w-full mt-2',
                borderClass(item.model),
                item.error ? 'border-red-500' : '',
              ]"
              v-model="selected[item.model]"
              :placeholder="$t(item.place)"
              @focus="handleFocus(item.model)"
              @blur="handleBlur(item.model)"
              @change="item.action ? change(item.action) : null"
              :required="item.required"
            />
            <div v-if="item.error" class="text-red-500 text-sm mt-1">
              {{ item.error }}
            </div>
          </div>
        </div>
        <div v-else-if="item.type == 'text-select'">
          <!-- <div class="relative text-select-dropdown-wrapper">
            <div class="cursor-pointer flex justify-between p-2 border rounded-lg"
              @click="toggleTextSelectDropdown" 
              tabindex="0"
              @keydown.esc="closeTextSelectDropdown"
              @keydown.ente  r="toggleTextSelectDropdown"
              @keydown.space.prevent="toggleTextSelectDropdown"
              >
              <span class="text-gray-900 font-medium">
                {{
                  selected[item.model] == "" ? $t(item.place) : selected[item.model]
                }}
              </span>
              <div class="flex gap-1 items-center">
                <WidgetIcon :icon="showDropdown ? 'chevronup' : 'chevrondown'" />
              </div>
            </div>
            <div v-if="showDropdown" tabindex="-1"
              class="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
              <div class="relative px-3 py-2">
                <span class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  <WidgetIcon icon="search" />
                </span>
                <input type="text" v-model="dropdownSearchQuery" placeholder="Search" ref="dropdownSearchInput"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  @mousedown.stop @keydown.esc="showDropdown = false" />
              </div>
              <div v-for="itemList in filteredTextSelectItem(item.list, dropdownSearchQuery)" :key="itemList" @mousedown.prevent="
                selectData(itemList, item.value, item.model)
                " class="px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between items-center">
                <span class="text-gray-500">{{ $t(itemList[item.display]) }}</span>
              </div>
              <div v-if="filteredTextSelectItem(item.list, dropdownSearchQuery).length === 0" class="px-3 py-2 text-gray-500">
                {{ item.notfound ? $t(item.notfound) : $t("No Items Found") }}
              </div>
            </div>
          </div> -->
          <WidgetTextSelect
            :wrapperId="`form-${item.model}`"
            v-model="selected[item.model]"
            :itemLists="item.list"
            value="value"
            display="value"
          />
        </div>
        <div v-else-if="item.type == 'timezone'">
          <WidgetTextSelect
            :wrapperId="`timezone-form-${item.model}`"
            v-model="selected[item.model]"
            :itemLists="timezones"
            value="value"
            display="value"
          >
            <template #item="{ item }">
              <div class="flex items-center gap-2">
                <span class="text-gray-700">{{ item.display }}</span>
                <span
                  class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded"
                  >({{ item.utcString }})</span
                >
              </div>
            </template>
            <template #selectedItem="{ item: geol }">
              <div class="flex items-center gap-2">
                <span class="text-gray-700">{{
                  (timezones.find((item) => item.value === geol) || {}).display
                }}</span>
                <span
                  class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded"
                  >({{
                    (timezones.find((item) => item.value === geol) || {})
                      .utcString
                  }})</span
                >
              </div>
            </template>
          </WidgetTextSelect>
        </div>
        <div v-else-if="item.type == 'country'">
          <div class="relative country-dropdown-wrapper">
            <WidgetTextSelect
              :wrapperId="`country-form-${item.model}`"
              :class="getClass(item, showCountryDropdown)"
              v-model="selected[item.model]"
              :itemLists="filteredCountryLabels"
              value="value"
              :place-holder="$t('Select Country')"
              display="value"
            />
            <div v-if="item.error" class="text-red-500 text-sm mt-1">
              {{ item.error }}
            </div>
          </div>
        </div>
        <div v-else-if="item.type === 'read-edit'">
          <div class="cursor-pointer text-[14px] font-bold text-gray-900">
            {{ selected[item.model] || $t(item.place) }}
          </div>
        </div>
        <div v-else-if="item.type === 'text-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{ selected[item.model] || "-" || $t("Click to edit") }}
          </div>

          <input
            v-else
            type="text"
            :class="[
              item.class ?? '',
              'border-b font-bold focus:font-bold outline-none w-full mt-2',
              'border-t-0 border-l-0 border-r-0',
              borderClass(item.model),
            ]"
            v-model="editingValues[item.model]"
            @focus="handleFocus(item.model)"
            @blur="
              finishEditing(indexForm, item);
              handleBlur(item.model);
            "
            @keyup.enter="finishEditing(indexForm, item)"
            :placeholder="$t(item.place ?? '')"
            :required="item.required"
          />
        </div>
        <div v-else-if="item.type === 'number-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{
              selected[item.model] === null ||
              selected[item.model] === undefined ||
              selected[item.model] === ""
                ? $t("-")
                : formatThousandsDot(selected[item.model])
            }}
          </div>

          <input
            v-else
            type="text"
            inputmode="numeric"
            :class="[
              item.class ??
                'custom-input border rounded outline-none p-2 w-full mt-2',
              borderClass(item.model),
            ]"
            v-model="editingValues[item.model]"
            @focus="handleFocus(item.model)"
            @blur="
              finishEditing(indexForm, item);
              handleBlur(item.model);
            "
            @keyup.enter="finishEditing(indexForm, item)"
            @keypress="isNumber"
            :placeholder="$t(item.place)"
            :required="item.required"
          />
        </div>
        <div v-else-if="item.type === 'postcode-edit'">
          <!-- Display mode -->
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{
              selected[item.model] === null ||
              selected[item.model] === undefined ||
              selected[item.model] === ""
                ? $t(item.place) || $t("Click to edit")
                : selected[item.model]
            }}
          </div>

          <!-- Edit mode -->
          <input
            v-else
            :type="item.isNumeric ? 'number' : 'text'"
            :class="[
              item.class ??
                'custom-input border rounded outline-none p-2 w-full mt-2',
              borderClass(item.model),
            ]"
            v-model="editingValues[item.model]"
            @focus="handleFocus(item.model)"
            @keypress="isNumber"
            @blur="
              finishEditing(indexForm, item);
              handleBlur(item.model);
            "
            @keyup.enter="finishEditing(indexForm, item)"
            :placeholder="$t(item.place)"
            :required="item.required"
          />
        </div>
        <div v-else-if="item.type === 'currency-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{
              selected[item.model] === null ||
              selected[item.model] === "" ||
              selected[item.model] === undefined
                ? $t(item.place) || $t("Click to edit")
                : $helper.formatDecimal(selected[item.model])
            }}
            €
          </div>

          <input
            v-else
            type="number"
            step="any"
            :class="[
              item.class ??
                'custom-input border rounded outline-none p-2 w-full mt-2',
              borderClass(item.model),
            ]"
            v-model="editingValues[item.model]"
            @focus="handleFocus(item.model)"
            @blur="
              finishEditing(indexForm, item);
              handleBlur(item.model);
            "
            @keyup.enter="finishEditing(indexForm, item)"
            @keypress="isAmountChar"
            :placeholder="$t(item.place)"
            :required="item.required"
          />
        </div>
        <div v-else-if="item.type === 'date-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{
              $helper.formatDateCustom(selected[item.model]) ||
              $t("date format")
            }}
          </div>

          <VueDatePicker
            v-else
            :locale="$i18n.locale"
            v-model="selected[item.model]"
            @update:model-value="
              $emit('update-read', { index: indexForm, value: true })
            "
            :format="formatDate"
            :max-date="today"
            :min-date="item.minDate"
            :disabled-dates="item.disabledDates"
            :enable-time-picker="false"
            :clearable="true"
            input-class-name="dp-custom-input"
            :placeholder="$t('date format')"
            :auto-apply="true"
            :close-on-auto-apply="true"
            :teleport="false"
            class="w-full mt-2"
          >
            <template #trigger>
              <div class="relative">
                <input
                  type="text"
                  :value="formatDate(selected[item.model])"
                  @input="handleManualInput($event, item.model)"
                  :placeholder="$t('date format')"
                  class="w-full pl-10 pr-4 py-2 border rounded text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                  :class="borderClass(item.model)"
                  @focus="handleFocus(item.model)"
                  @blur="handleBlur(item.model)"
                />
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400"
                >
                  <WidgetIcon icon="calendar" class="text-gray-500" />
                </div>
              </div>
            </template>
          </VueDatePicker>
        </div>

        <div v-else-if="item.type === 'country-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{ selected[item.model] || $t(item.place) || $t("Click to edit") }}
          </div>

          <div v-else class="relative country-edit-dropdown-wrapper">
            <div
              class="cursor-pointer flex justify-between p-2 rounded-lg border"
              :class="borderClass(item.model)"
              @click="showCountryEditDropdown = !showCountryEditDropdown"
              tabindex="0"
              @focusin="handleFocus(item.model)"
              @focusout="handleBlur(item.model)"
            >
              <span
                class="font-medium"
                :class="
                  !selected[item.model] ? 'text-gray-500' : 'text-gray-900'
                "
              >
                {{
                  selected[item.model] == "" || selected[item.model] == null
                    ? $t("Select Country")
                    : selected[item.model]
                }}
              </span>
              <div class="flex gap-1 items-center">
                <WidgetIcon
                  :icon="showCountryEditDropdown ? 'chevronup' : 'chevrondown'"
                />
              </div>
            </div>

            <div
              v-if="showCountryEditDropdown"
              tabindex="-1"
              class="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto"
            >
              <div
                class="relative px-3 py-2 border-b border-gray-100 bg-white top-0"
              >
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"
                >
                  <WidgetIcon icon="search" />
                </span>
                <input
                  type="text"
                  v-model="countryLabelSearchQuery"
                  :placeholder="$t('Search')"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  @mousedown.stop
                  @keydown.esc="showCountryEditDropdown = false"
                />
              </div>

              <div
                v-for="country in filteredCountryLabels"
                :key="country.value"
                @mousedown.prevent="
                  selectCountryType(country.display, item.model);
                  showCountryEditDropdown = false;
                  editing[item.model] = false;
                "
                class="px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between items-center"
              >
                <span class="text-gray-700">{{ $t(country.display) }}</span>
              </div>

              <div
                v-if="filteredCountryLabels.length === 0"
                class="px-3 py-2 text-gray-500"
              >
                {{ $t(item.notfound) ?? $t("No Items Found") }}
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="item.type === 'select-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{
              getSelectEditDisplay(item) ||
              $t(item.place) ||
              $t("Click to edit")
            }}
          </div>

          <div v-else class="relative select-edit-dropdown-wrapper">
            <div
              class="cursor-pointer flex justify-between p-2 rounded-lg border"
              :class="borderClass(item.model)"
              @click="
                showSelectEditDropdown[item.model] =
                  !showSelectEditDropdown[item.model]
              "
              tabindex="0"
              @focusin="handleFocus(item.model)"
              @focusout="handleBlur(item.model)"
            >
              <span
                class="font-medium"
                :class="
                  !selected[item.model] ? 'text-gray-500' : 'text-gray-900'
                "
              >
                {{ getSelectEditDisplay(item) || $t(item.place) }}
              </span>
              <div class="flex gap-1 items-center">
                <WidgetIcon
                  :icon="
                    showSelectEditDropdown[item.model]
                      ? 'chevronup'
                      : 'chevrondown'
                  "
                />
              </div>
            </div>

            <div
              v-if="showSelectEditDropdown[item.model]"
              tabindex="-1"
              class="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto"
            >
              <!-- <div class="relative px-3 py-2 border-b border-gray-100 bg-white top-0"> -->
              <!-- <span class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"> -->
              <!-- <WidgetIcon icon="search" /> -->
              <!-- </span> -->
              <!-- <input type="text" v-model="dropdownSearchQuery" :placeholder="$t('Search')" -->
              <!-- class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" -->
              <!-- @mousedown.stop @keydown.esc="showDropdown = false" /> -->
              <!-- </div> -->

              <div
                v-for="opt in filteredSelectOptions(item)"
                :key="
                  typeof opt === 'string'
                    ? opt
                    : (opt[item.value] ??
                      opt.value ??
                      opt.id ??
                      JSON.stringify(opt))
                "
                @mousedown.prevent="
                  selectSelectEdit(opt, item);
                  showSelectEditDropdown[item.model] = false;
                  editing[item.model] = false;
                "
                class="px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between items-center"
              >
                <span class="text-gray-700">
                  {{
                    typeof opt === "string"
                      ? opt
                      : (opt[item.display] ?? opt.label ?? opt.name)
                  }}
                </span>
              </div>

              <div
                v-if="filteredSelectOptions(item).length === 0"
                class="px-3 py-2 text-gray-500"
              >
                {{ $t("No Items Found") }}
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="item.type == 'point'">
          <input
            type="text"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="[
              item.class && item.class.input ? item.class.input : '',
              borderClassByValue(point, '__point__'),
            ]"
            v-model="point"
            :placeholder="$t(item.place)"
            @focus="handleFocusKey('__point__')"
            @blur="handleBlurKey('__point__')"
            @change="item.action.change ? change(item.action.change) : null"
            @keypress.enter="($emit(item.action.add, point), (point = ''))"
            :required="item.required"
          />
          <ul
            v-if="selected[item.model].length > 0"
            :class="item.class && item.class.ul ? item.class.ul : ''"
          >
            <li
              v-for="(child, index) in selected[item.model]"
              @click="
                item.action.delete ? $emit(item.action.delete, index) : null
              "
              :class="item.class && item.class.li ? item.class.li : ''"
              :key="child"
            >
              {{ $t(child) }}
              <div
                v-if="item.html"
                :class="item.class && item.class.custom"
                v-html="item.html"
              ></div>
            </li>
          </ul>
        </div>
        <!-- //type readonly -->
        <div v-else-if="item.type == 'readonly'">
          <input
            type="text"
            class="custom-input border border-gray-300 rounded outline-none p-2 w-full mt-2"
            :class="item.class ?? ''"
            :placeholder="$t(item.place)"
            v-model="selected[item.model]"
            readonly
          />
        </div>
        <!-- //type email -->
        <div v-else-if="item.type == 'email'">
          <div class="relative mt-2 w-full">
            <span
              class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500"
            >
              <WidgetIcon icon="mail" />
            </span>
            <input
              type="email"
              class="pl-10 pr-6 py-2 border rounded w-full outline-none"
              :class="[
                validateEmail(item.model)
                  ? borderClass(item.model)
                  : 'border-red-500',
                item.error ? 'border-red-500' : '',
              ]"
              :placeholder="$t(item.place)"
              v-model="selected[item.model]"
              @focus="handleFocus(item.model)"
              @blur="handleBlur(item.model)"
              :required="item.required"
            />
          </div>
          <p
            v-if="!validateEmail(item.model) && selected[item.model]"
            class="text-red-500 text-sm mt-1"
          >
            {{ $t("Please enter a valid email address") }}
          </p>
          <p v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </p>
        </div>
        <!-- //type textarea -->
        <div v-else-if="item.type == 'textarea'">
          <textarea
            class="border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            :placeholder="$t(item.place)"
            v-model="selected[item.model]"
            :required="item.required"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          ></textarea>
        </div>
        <div
          v-else-if="item.type == 'html'"
          class="border border-gray-300 outline-none p-2 w-full mt-2"
        >
          <button
            type="button"
            @click="openGallery"
            class="rounded-sm text-white p-2 shadow-md bg-blue-500 m-4"
          >
            <i class="fas fa-image" />
          </button>
          <!-- <Editor :api-key="tinyMceKey" v-model="selected[item.model]" :init="{ -->

          <!-- plugins: -->
          <!-- 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount code', -->
          <!-- toolbar: -->
          <!-- 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat | code', -->
          <!-- }" /> -->
        </div>
        <div v-else-if="item.type == 'datepicker-native'">
          <WidgetInputCalendar
            @confirm="
              selected[item.model] = $event;
              item?.oninput($event, selected);
            "
            :max-date="item?.maxDate"
            :min-date="item?.minDate"
          />
        </div>
        <div v-else-if="item.type == 'timepicker'">
          <div class="relative">
            <input
              type="time"
              :placeholder="$t('time format')"
              v-model="selected[item.model]"
              class="w-full pl-10 pr-4 py-2 border rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 hide-time-icon"
              :class="borderClass(item.model)"
              @focus="handleFocus(item.model)"
              @blur="handleBlur(item.model)"
              @input="item?.oninput($event, selected)"
              :max="item.maxTime"
            />
            <div
              class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400"
            >
              <WidgetIcon icon="time" class="text-gray-900" />
            </div>
          </div>
        </div>
        <div v-else-if="item.type == 'date'">
          <input
            type="date"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            v-model="selected[item.model]"
            :required="item.required"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />
        </div>
        <div v-else-if="item.type == 'datepicker'">
          <VueDatePicker
            :locale="$i18n.locale"
            v-model="selected[item.model]"
            :format="formatDate"
            :max-date="today"
            :min-date="item.minDate"
            :disabled-dates="item.disabledDates"
            :enable-time-picker="false"
            :clearable="true"
            input-class-name="dp-custom-input"
            :placeholder="$t(item.place) || $t('date format')"
            :auto-apply="true"
            :close-on-auto-apply="true"
            :teleport="false"
            class="w-full mt-2"
          >
            <template #trigger>
              <div class="relative">
                <input
                  type="text"
                  :value="formatDate(selected[item.model])"
                  @input="handleManualInput($event, item.model)"
                  :placeholder="$t(item.place) || $t('date format')"
                  class="w-full pl-10 pr-4 py-2 border rounded text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                  :class="borderClass(item.model)"
                  @focus="handleFocus(item.model)"
                  @blur="handleBlur(item.model)"
                />
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400"
                >
                  <WidgetIcon icon="calendar" class="text-gray-500" />
                </div>
              </div>
            </template>
          </VueDatePicker>
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <div v-else-if="item.type == 'month'">
          <select
            name="bulan"
            class="custom-input border rounded outline-none p-2 w-1/2 mt-2"
            :class="borderClass(item.model)"
            v-model="selected[item.model]"
            :required="item.required"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          >
            <option
              v-for="(bulan, index) in bulanList"
              :key="index"
              :value="index + 1"
            >
              {{ $t(bulan) }}
            </option>
          </select>
        </div>
        <div v-else-if="item.type == 'year'">
          <input
            type="number"
            id="year"
            name="year"
            min="1900"
            max="2100"
            step="1"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            v-model="selected[item.model]"
            :required="item.required"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />
        </div>
        <!-- //type list -->
        <div v-else-if="item.type == 'list'">
          <input
            type="text"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="[item.class ?? '', borderClass(item.model)]"
            v-model="selected[item.model]"
            :required="item.required"
            :list="item.id"
            :placeholder="$t(item.place)"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />
          <datalist :id="item.id">
            <option value="">{{ item.place }}</option>
            <option disabled value="">
              {{ item.place ? $t(item.place) : $t("Pilih Opsi") }}
            </option>
            <option
              v-for="items in item.list"
              :key="items[item.value]"
              :value="items[item.value]"
            >
              {{ $t(items[item.display]) }}
            </option>
          </datalist>
        </div>
        <!-- //type pass -->
        <div v-else-if="item.type == 'pass'">
          <div class="relative mt-2">
            <input
              :type="item.show ? 'text' : 'password'"
              class="custom-input border rounded outline-none p-2 w-full mt-2"
              :class="borderClass(item.model)"
              :placeholder="$t(item.place)"
              v-model="selected[item.model]"
              :required="item.required"
              @focus="handleFocus(item.model)"
              @blur="handleBlur(item.model)"
              @change="item.change ? change(item.change) : null"
            />

            <button
              type="button"
              class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 focus:outline-none"
              @click="$emit('showPass', indexForm)"
            >
              <WidgetIcon v-if="item.show" icon="eye" class="text-sm" />
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.056 10.056 0 012.507-4.263m1.636-1.419A9.961 9.961 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.056 10.056 0 01-4.302 5.112M15 12a3 3 0 00-3-3"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 3l18 18"
                />
              </svg>
            </button>
          </div>
        </div>
        <!-- //type showpass -->
        <div v-else-if="item.type == 'showpass'">
          <input
            :type="item.status ? 'password' : 'text'"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            v-model="selected[item.model]"
            :required="item.required"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />

          <input type="checkbox" @click="item.status = !item.status" />
          <label> {{ $t(item.title) }}</label>
        </div>
        <!-- //type number -->
        <div v-else-if="item.type == 'postcode'">
          <input
            type="text"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            @keypress="isAmountChar"
            v-model="selected[item.model]"
            :required="item.required"
            :placeholder="$t(item.place)"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            inputmode="numeric"
          />
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <div v-else-if="item.type == 'number'">
          <input
            type="text"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            :value="
              numberDisplay[item.model] !== undefined
                ? numberDisplay[item.model]
                : (selected[item.model] ?? '')
            "
            @input="onNumberInput($event, item.model)"
            @blur="
              item.format ? $emit(item.formatAction, item.model) : '';
              onNumberBlur(item.model);
              handleBlur(item.model);
            "
            @focus="
              onNumberFocus(item.model);
              handleFocus(item.model);
            "
            @keypress="isAmountChar"
            :required="item.required"
            :placeholder="$t(item.place)"
            inputmode="numeric"
          />
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <div v-else-if="item.type == 'amount'">
          <div class="relative">
            <input
              type="text"
              class="custom-input border rounded outline-none p-2 w-full mt-2"
              :class="borderClass(item.model)"
              :placeholder="$t(item.place)"
              :required="item.required"
              inputmode="numeric"
              :value="
                amountDisplay[item.model] !== undefined
                  ? amountDisplay[item.model]
                  : selected[item.model] === null ||
                      selected[item.model] === undefined ||
                      selected[item.model] === ''
                    ? ''
                    : $helper.formatDecimal(selected[item.model])
              "
              @focusin="
                onAmountFocus(item.model);
                handleFocus(item.model);
              "
              @keypress="isAmountChar"
              @input="onAmountInput($event, item.model)"
              @blur="
                onAmountBlur(item.model);
                handleBlur(item.model);
              "
            />
            <span
              class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 - pr-1"
              >€</span
            >
          </div>
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <div v-else-if="item.type === 'phone-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{ phoneEditDisplay(item) }}
          </div>

          <div v-else class="flex w-full relative phone-dropdown-wrapper">
            <div class="relative inline-block text-neutral-500">
              <div
                @click="toggleDropdown"
                class="flex items-center bg-gray-50 rounded-l px-2 h-[40px] gap-4"
                :class="[borderClass(item.model), 'border']"
              >
                <div
                  class="bg-transparent border-0 rounded-l-md appearance-none cursor-pointer focus:outline-none focus:ring-0 mr-2"
                >
                  <span class="text-sm flex gap-2 items-center">
                    <img
                      v-if="selectedCountry?.image_url"
                      :src="selectedCountry?.image_url"
                      class="w-7 h-5 object-cover"
                      alt="flag"
                    />
                    {{ selectedCountry.code }}
                  </span>
                </div>
                <WidgetIcon icon="chevrondown" />
              </div>
            </div>

            <div
              v-if="isOpen"
              class="absolute mt-10 w-72 bg-white border border-gray-300 rounded-md shadow-lg custom-dropdown-options text-neutral-500 z-[100] max-h-80 overflow-y-auto overscroll-contain"
            >
              <div
                class="relative px-3 py-2 border-b border-gray-100 bg-white top-0"
              >
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"
                >
                  <WidgetIcon icon="search" />
                </span>
                <input
                  type="text"
                  v-model="countrySearchQuery"
                  :placeholder="$t('Search')"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  @mousedown.stop
                  @keydown.esc="isOpen = false"
                />
              </div>

              <div
                v-for="country in filteredCountries"
                :key="country.label + '|' + country.value"
                class="py-2 px-2 cursor-pointer text-sm hover:bg-gray-100 option-item flex items-center gap-2"
                :class="{
                  'bg-gray-200': selectedCountry.code === country.code,
                }"
                @click="selectCountry(item.country_code, country)"
              >
                <img
                  v-if="country.image_url"
                  :src="country?.image_url"
                  class="w-6 h-4 object-cover"
                  alt="flag"
                />
                <span class="flex-1 truncate">{{ country.label }}</span>
                <span class="text-gray-700 font-medium">{{
                  country.code
                }}</span>
              </div>

              <div
                v-if="filteredCountries.length === 0"
                class="px-3 py-2 text-gray-500"
              >
                {{ $t("No Items Found") }}
              </div>
            </div>

            <input
              type="text"
              class="custom-input border-t border-b border-r rounded-r outline-none px-1 w-full"
              :class="borderClass(item.model)"
              @keypress="isAmountChar"
              @blur="
                item.format ? $emit(item.formatAction, item.model) : '';
                handleBlur(item.model);
                finishEditing(indexForm, item);
              "
              v-model="editingValues[item.model]"
              :required="item.required"
              :placeholder="$t(item.place)"
              @focus="handleFocus(item.model)"
              @keyup.enter="finishEditing(indexForm, item)"
              @change="selectCountry(item.country_code, selectedCountry)"
              inputmode="numeric"
            />
          </div>
        </div>

        <div v-else-if="item.type == 'custom_phone'">
          <div class="flex w-full relative phone-dropdown-wrapper">
            <div class="relative inline-block text-neutral-500">
              <div
                @click="toggleCustomPhoneDropdown(item.model)"
                class="flex items-center bg-gray-50 rounded-l px-2 h-[40px] gap-4"
                :class="[borderClass(item.model), 'border']"
              >
                <div
                  class="bg-transparent border-0 rounded-l-md appearance-none cursor-pointer focus:outline-none focus:ring-0 mr-2"
                >
                  <span class="text-sm flex gap-2 items-center">
                    <img
                      v-if="
                        getCustomPhoneSelectedCountry(item.model)?.image_url
                      "
                      :src="
                        getCustomPhoneSelectedCountry(item.model)?.image_url
                      "
                      class="w-7 h-5 object-cover"
                      alt="flag"
                    />
                    {{ getCustomPhoneSelectedCountry(item.model).code }}
                  </span>
                </div>
                <WidgetIcon icon="chevrondown" />
              </div>
            </div>

            <div
              v-if="isCustomPhoneOpen[item.model]"
              class="absolute z-10 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden flex flex-col top-full mt-1 w-72"
            >
              <div
                class="relative px-3 py-2 bg-white border-b border-gray-200 flex-shrink-0"
              >
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"
                >
                  <WidgetIcon icon="search" />
                </span>
                <input
                  type="text"
                  v-model="customPhoneCountrySearchQuery[item.model]"
                  :placeholder="$t('Search')"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#AD5160] focus:border-transparent"
                  @mousedown.stop
                  @keydown.esc="isCustomPhoneOpen[item.model] = false"
                />
              </div>
              <div class="overflow-y-auto thin-scrollbar flex-1">
                <div
                  v-for="country in getFilteredCustomPhoneCountries(item.model)"
                  :key="country.label + '|' + country.value"
                  class="py-2 px-2 cursor-pointer text-sm hover:bg-[#FAEEF0] option-item flex items-center gap-2"
                  :class="{
                    'bg-[#FAEEF0]':
                      getCustomPhoneSelectedCountry(item.model).code ===
                      country.code,
                  }"
                  @click="selectCustomPhoneCountry(item.model, country)"
                >
                  <img
                    v-if="country.image_url"
                    :src="country?.image_url"
                    class="w-6 h-4 object-cover"
                    alt="flag"
                  />
                  <span class="flex-1 truncate">{{ country.label }}</span>
                  <span class="text-gray-700 font-medium">{{
                    country.code
                  }}</span>
                </div>

                <div
                  v-if="
                    getFilteredCustomPhoneCountries(item.model).length === 0
                  "
                  class="px-3 py-2 text-gray-500"
                >
                  {{ $t("No Items Found") }}
                </div>
              </div>
            </div>

            <input
              type="text"
              class="custom-input border-t border-b border-r rounded-r outline-none px-1 w-full"
              :class="borderClass(item.model)"
              v-model="customPhoneNumber[item.model]"
              :required="item.required"
              :placeholder="$t(item.place)"
              @focus="handleFocus(item.model)"
              @input="updateCustomPhone(item.model)"
              inputmode="numeric"
            />
          </div>
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <div v-else-if="item.type == 'custom_phone-edit'">
          <div
            v-if="item.read"
            @click="startEditing(indexForm, item)"
            class="cursor-pointer text-[14px] font-bold text-gray-900"
          >
            {{ selected[item.model] || $t("-") }}
          </div>

          <div v-else class="flex w-full relative phone-dropdown-wrapper">
            <div class="relative inline-block text-neutral-500">
              <div
                @click="toggleCustomPhoneEditDropdown(item.model)"
                class="flex items-center bg-gray-50 rounded-l px-2 h-[40px] gap-4"
                :class="[borderClass(item.model), 'border']"
              >
                <div
                  class="bg-transparent border-0 rounded-l-md appearance-none cursor-pointer focus:outline-none focus:ring-0 mr-2"
                >
                  <span class="text-sm flex gap-2 items-center">
                    <img
                      v-if="
                        getCustomPhoneEditSelectedCountry(item.model)?.image_url
                      "
                      :src="
                        getCustomPhoneEditSelectedCountry(item.model)?.image_url
                      "
                      class="w-7 h-5 object-cover"
                      alt="flag"
                    />
                    {{ getCustomPhoneEditSelectedCountry(item.model).code }}
                  </span>
                </div>
                <WidgetIcon icon="chevrondown" />
              </div>
            </div>

            <div
              v-if="isCustomPhoneEditOpen[item.model]"
              class="absolute mt-10 w-72 bg-white border border-gray-300 rounded-md shadow-lg custom-dropdown-options text-neutral-500 z-[100] max-h-80 overflow-y-auto overscroll-contain"
            >
              <div
                class="relative px-3 py-2 border-b border-gray-100 bg-white top-0"
              >
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"
                >
                  <WidgetIcon icon="search" />
                </span>
                <input
                  type="text"
                  v-model="customPhoneEditCountrySearchQuery[item.model]"
                  :placeholder="$t('Search')"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  @mousedown.stop
                  @keydown.esc="isCustomPhoneEditOpen[item.model] = false"
                />
              </div>

              <div
                v-for="country in getFilteredCustomPhoneEditCountries(
                  item.model
                )"
                :key="country.label + '|' + country.value"
                class="py-2 px-2 cursor-pointer text-sm hover:bg-gray-100 option-item flex items-center gap-2"
                :class="{
                  'bg-gray-200':
                    getCustomPhoneEditSelectedCountry(item.model).code ===
                    country.code,
                }"
                @click="selectCustomPhoneEditCountry(item.model, country)"
              >
                <img
                  v-if="country.image_url"
                  :src="country?.image_url"
                  class="w-6 h-4 object-cover"
                  alt="flag"
                />
                <span class="flex-1 truncate">{{ country.label }}</span>
                <span class="text-gray-700 font-medium">{{
                  country.code
                }}</span>
              </div>

              <div
                v-if="
                  getFilteredCustomPhoneEditCountries(item.model).length === 0
                "
                class="px-3 py-2 text-gray-500"
              >
                {{ $t("No Items Found") }}
              </div>
            </div>

            <input
              type="text"
              class="custom-input border-t border-b border-r rounded-r outline-none px-1 w-full"
              :class="borderClass(item.model)"
              v-model="customPhoneEditNumber[item.model]"
              :required="item.required"
              :placeholder="$t(item.place)"
              @focus="handleFocus(item.model)"
              @blur="finishEditingCustomPhone(indexForm, item)"
              @keyup.enter="finishEditingCustomPhone(indexForm, item)"
              @input="updateCustomPhoneEdit(item.model)"
              inputmode="numeric"
            />
          </div>
        </div>
        <div v-else-if="item.type == 'phone'">
          <div class="flex w-full relative phone-dropdown-wrapper">
            <div class="relative inline-block text-neutral-500">
              <div
                @click="toggleDropdown"
                class="flex items-center bg-gray-50 rounded-l px-2 h-[40px] gap-4"
                :class="[borderClass(item.model), 'border']"
              >
                <div
                  class="bg-transparent border-0 rounded-l-md appearance-none cursor-pointer focus:outline-none focus:ring-0 mr-2"
                >
                  <span class="text-sm flex gap-2 items-center">
                    <img
                      v-if="selectedCountry?.image_url"
                      :src="selectedCountry?.image_url"
                      class="w-7 h-5 object-cover"
                      alt="flag"
                    />
                    {{ selectedCountry.code }}
                  </span>
                </div>
                <WidgetIcon icon="chevrondown" />
              </div>
            </div>

            <div
              v-if="isOpen"
              class="absolute z-10 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden flex flex-col top-full mt-1 w-72"
            >
              <div
                class="relative px-3 py-2 bg-white border-b border-gray-200 flex-shrink-0"
              >
                <span
                  class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400"
                >
                  <WidgetIcon icon="search" />
                </span>
                <input
                  type="text"
                  v-model="countrySearchQuery"
                  :placeholder="$t('Search')"
                  class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#AD5160] focus:border-transparent"
                  @mousedown.stop
                  @keydown.esc="isOpen = false"
                />
              </div>
              <div class="overflow-y-auto thin-scrollbar flex-1">
                <div
                  v-for="country in filteredCountries"
                  :key="country.label + '|' + country.value"
                  class="py-2 px-2 cursor-pointer text-sm hover:bg-[#FAEEF0] option-item flex items-center gap-2"
                  :class="{
                    'bg-[#FAEEF0]': selectedCountry.code === country.code,
                  }"
                  @click="selectCountry(item.country_code, country)"
                >
                  <img
                    v-if="country.image_url"
                    :src="country?.image_url"
                    class="w-6 h-4 object-cover"
                    alt="flag"
                  />
                  <span class="flex-1 truncate">{{ country.label }}</span>
                  <span class="text-gray-700 font-medium">{{
                    country.code
                  }}</span>
                </div>

                <div
                  v-if="filteredCountries.length === 0"
                  class="px-3 py-2 text-gray-500"
                >
                  {{ $t("No Items Found") }}
                </div>
              </div>
            </div>

            <input
              type="text"
              class="custom-input border-t border-b border-r rounded-r outline-none px-1 w-full"
              :class="borderClass(item.model)"
              @keypress="isAmountChar"
              @blur="
                item.format ? $emit(item.formatAction, item.model) : '';
                handleBlur(item.model);
              "
              v-model="selected[item.model]"
              :required="item.required"
              :placeholder="$t(item.place)"
              @focus="handleFocus(item.model)"
              @change="selectCountry(item.country_code, selectedCountry)"
              inputmode="numeric"
            />
          </div>
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <!-- //type currency -->
        <div v-else-if="item.type == 'currency'">
          <div class="relative w-full mt-2">
            <input
              type="text"
              class="custom-input border rounded outline-none p-2 w-full pr-10"
              :class="borderClass(item.model)"
              :placeholder="$t(item.place)"
              :required="item.required"
              @keypress="isAmountChar"
              @blur="
                focusOut(item.model, item.display, $event);
                handleBlur(item.model);
              "
              @focus="
                focusIn(item.model, item.display, $event);
                handleFocus(item.model);
              "
              :value="currencyDisplayValue(item)"
              inputmode="numeric"
            />

            <span
              class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
            >
              €
            </span>
          </div>
          <div v-if="item.error" class="text-red-500 text-sm mt-1">
            {{ item.error }}
          </div>
        </div>
        <!-- //type datetime -->
        <div v-else-if="item.type == 'datetime'">
          <input
            type="datetime-local"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            :required="item.required"
            v-model="selected[item.model]"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />
        </div>
        <!-- //type time -->
        <div v-else-if="item.type == 'time'">
          <input
            type="time"
            class="custom-input border rounded outline-none p-2 w-full mt-2"
            :class="borderClass(item.model)"
            :required="item.required"
            v-model="selected[item.model]"
            @focus="handleFocus(item.model)"
            @blur="handleBlur(item.model)"
            @change="item.change ? change(item.change) : null"
          />
        </div>
        <!-- //type bool -->
        <div v-else-if="item.type == 'bool'">
          <input
            type="checkbox"
            id="checkbox"
            class="mx-2"
            v-model="selected[item.model]"
            :required="item.required"
            @change="item.change ? change(item.change) : null"
          />
          <label for="checkbox"> {{ $t(item.label) }}</label>
        </div>
        <div v-else-if="item.type == 'bool-check'">
          <WidgetInputBool
            v-model="selected[item.model]"
            :title="item.title"
            :subtitle="item.subtitle"
          />
        </div>
        <div v-else-if="item.type == 'checkbox'">
          <CheckBox
            :modelValue="selected[item.model]"
            :label="item.place"
            :id="item.id"
            :required="item.required"
            :class="item.class ?? ''"
            @update:modelValue="(val) => (selected[item.model] = val)"
            @change="item.change ? change(item.change) : null"
          />
        </div>
        <!-- //type file -->
        <div v-else-if="item.type == 'file'">
          <input
            type="file"
            class="custom-input border border-gray-300 rounded outline-none p-2 w-full mt-2"
            :id="selected[item.model]"
            @change="
              previewFiles(item.model, item.extension, item.allow, $event)
            "
            :aria-describedby="item.model"
            :required="item.required"
          />
          <small :id="item.model" class="form-text text-muted"
            >{{ $t("Allowed") }} :<b> {{ $t(item.allow) }}</b></small
          >
          <!-- Image Preview -->
          <div v-if="imagePreview && item.preview" class="mt-3">
            <img
              :src="imagePreview"
              :class="item.class ? item.class : 'w-full '"
              alt="Preview"
            />
          </div>
        </div>
        <!-- //type select -->
        <div v-else-if="item.type == 'select-list'">
          <WidgetSelectList
            v-model="selected[item.model]"
            :list="item.list"
            :empty-label="item.emptyLabel ?? $t('No Selected')"
            :selectAll="false"
            :isSearch="true"
            @fetch="($event) => $emit(item.fetch, $event)"
            :searchPlacholder="item.place"
            :classCustom="item.error ? 'border-red-500' : ''"
            :error="item.error ?? null"
          />
        </div>
        <div v-else-if="item.type == 'select'">
          <WidgetSelectListForm
            v-model="selected[item.model]"
            :list="item.list"
            :display="item.display"
            :value="item.value"
            :empty-label="item.place ? $t(item.place) : $t('Choose Option')"
            :selectAll="false"
            :isSearch="false"
            @actionApply="null"
            @actionRemove="null"
            :hidePlaceholder="item.hidePlaceholder"
          />
        </div>
        <div v-else-if="item.type == 'select-check-flag'">
          <div class="flex w-full md:gap-[120px] sm:gap-4">
            <WidgetInputCheckFlag
              v-for="lang in item.languages"
              :key="lang.code"
              v-model="selected[item.model]"
              :value="lang.code"
              :title="lang.label"
              :flag="lang.flag"
            />
          </div>
        </div>
        <div v-else-if="item.type == 'select-flag'">
          <WidgetInputFlag
            v-model="selected[item.model]"
            :required="item.required"
            :title="item.title"
            :languages="item.languages"
          />
        </div>
        <small v-if="item.note" class="form-text text-muted"
          >{{ $t("Note") }} :<b> {{ item.note }}</b></small
        >
        <p v-if="formErrors && formErrors[item.model]" :class="errorClass">
          {{ formErrors[item.model] }}
        </p>
      </div>
    </div>
    <div v-if="!hiden" class="form-group">
      <Button
        v-if="isCancel"
        @click="$emit(actionCancel)"
        variant="defaultText"
        >{{ $t("Cancel") }}</Button
      >
      <Button
        type="submit"
        :class="`${disabled ? 'bg-gray-400' : ''} ${submitclass}`"
        :disabled="disabled ?? false"
      >
        {{ submitname }}
      </Button>
    </div>

    <div
      v-if="response"
      class="card p-6 bg-white text-red-600 border-x-2 border-b-black"
    >
      <p>{{ response ?? "" }}</p>
    </div>
  </form>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import { validateForm } from "@/lib/validator";
import type { FormType } from "~/model/format";
import CheckBox from "./CheckBox.vue";
import VueDatePicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { timezones } from "~/lib/strHelper";
// Countries JSON module-scope cache to avoid duplicate fetches across remounts
const __countriesRawCache: Record<string, any[] | null> = {};
const __countriesRawPromise: Record<string, Promise<any[]> | null> = {};

export default defineComponent({
  components: {
    CheckBox,
    VueDatePicker,
  },
  props: {
    title: {
      type: String,
      default: "",
    },
    titleClass: {
      type: String,
      default: "",
    },
    actionCancel: {
      type: String,
      default: "",
    },
    isCancel: {
      type: Boolean,
      default: false,
    },
    selected: {
      type: Object,
      default: {},
    },
    formErrors: {
      type: Object,
      default: {},
    },
    form: {
      type: Object,
      default: [] as FormType[],
    },
    action: {
      type: String,
      required: false,
      default: "",
    },
    submitname: { type: String, default: "Submit" },
    submitclass: { type: String, default: "" },
    response: { type: String, default: "" },
    formClass: { type: String, default: "" },
    errorClass: { type: String, default: "" },
    disabled: {
      type: Boolean,
      default: false,
    },
    hiden: {
      type: Boolean,
      default: false,
    },
    itemClass: {
      type: String,
      default: "",
    },
    validation: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      today: new Date(),
      point: "",
      imagePreview: null,
      showDropdown: false,
      showSelectEditDropdown: {} as Record<string, boolean>,
      showCountryDropdown: false,
      showCountryEditDropdown: false,
      timezones,
      bulanList: [
        "January",
        "February",
        "March",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ],
      countries: [] as any[],
      selectedCountry: {
        code: "+49",
        label: "Germany",
        icon: "https://countryflagsapi.com/png/Germany",
        image: "🇩🇪",
        image_url: "/flags/germany.png",
      },
      editing: {},
      editingValues: {},
      isOpen: false,
      dropdownSearchQuery: "",
      countrySearchQuery: "",
      countryLabelSearchQuery: "",
      isEmailValid: true,
      countrys: ["German", "UK", "France"],
      focusMap: {} as Record<string, boolean>,
      amountDisplay: {} as Record<string, string>,
      amountTouched: {} as Record<string, boolean>,
      currencyTouched: {} as Record<string, boolean>,
      numberDisplay: {} as Record<string, string>,
      customPhoneSelectedCountry: {} as Record<string, any>,
      customPhoneNumber: {} as Record<string, string>,
      isCustomPhoneOpen: {} as Record<string, boolean>,
      customPhoneCountrySearchQuery: {} as Record<string, string>,
      customPhoneEditSelectedCountry: {} as Record<string, any>,
      customPhoneEditNumber: {} as Record<string, string>,
      isCustomPhoneEditOpen: {} as Record<string, boolean>,
      customPhoneEditCountrySearchQuery: {} as Record<string, string>,
    };
  },
  computed: {
    formattedDate(target: string) {
      const val = target;
      if (!val) return "";
      const date = new Date(val);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    },
    filteredCountries() {
      const q = this.countrySearchQuery?.trim().toLowerCase() || "";
      const qDigits = q.replace(/[^0-9]/g, "");
      const list = !q
        ? this.countries
        : this.countries.filter((c) => {
            const label = (c.label || "").toLowerCase();
            const labelMatch = label.includes(q);
            const codeStr = (c.value || c.code || "").toString();
            const codeDigits = codeStr.replace(/[^0-9]/g, "");
            const plusCode = (c.code || "").toString().toLowerCase();
            const codeMatch = qDigits ? codeDigits.startsWith(qDigits) : false;
            const plusMatch = q.startsWith("+")
              ? plusCode.startsWith(q)
              : false;
            return labelMatch || codeMatch || plusMatch;
          });
      return this.uniqueByLabelValue(list);
    },
    filteredCountryLabels() {
      // Build labels from countries.json; fallback to existing countrys array
      const labelsSource = (
        this.countries && this.countries.length
          ? this.countries.map((c) => c.label)
          : this.countrys || []
      ) as string[];

      const uniqueLabels = Array.from(new Set(labelsSource.filter(Boolean)));

      const q = (this.countryLabelSearchQuery || "").trim().toLowerCase();
      const filtered = q
        ? uniqueLabels.filter((l) => (l || "").toLowerCase().includes(q))
        : uniqueLabels;
      console.log({ filtered });
      // Show all results; container scrolls to prevent overflow
      return filtered.map((c) => ({ value: c, display: c }));
    },
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    document.removeEventListener("keydown", this.handleKeyDown);
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
    document.addEventListener("keydown", this.handleKeyDown);
    this.loadCountries();
    this.$nextTick(() => {
      try {
        this.initAmountDisplays();
      } catch {}
      try {
        this.initNumberDisplays();
      } catch {}
    });
  },
  watch: {
    selected: {
      deep: true,
      handler() {
        this.tryInitSelectedCountry();
        this.initAmountDisplays();
        this.initNumberDisplays();
        this.initCustomPhoneFields();
      },
    },
    form: {
      deep: true,
      handler() {
        this.tryInitSelectedCountry();
        this.initAmountDisplays();
        this.initNumberDisplays();
        this.initCustomPhoneFields();
      },
    },
  },
  methods: {
    closeCountryDropdown() {
      this.showCountryDropdown = false;
      this.countryLabelSearchQuery = "";
    },

    closeCountryEditDropdown() {
      this.showCountryEditDropdown = false;
      this.countryLabelSearchQuery = "";
    },

    filteredTextSelectItem(listItem, serchQuery) {
      return listItem.filter(
        (li) =>
          li?.value?.toLowerCase()?.includes(serchQuery.toLowerCase()) ||
          li?.display?.toLowerCase()?.includes(serchQuery.toLowerCase())
      );
    },
    // toggleTextSelectDropdown() {
    // this.showDropdown = !this.showDropdown;
    // if (this.showDropdown) {
    // this.$nextTick(() => {
    // if (this.$refs.dropdownSearchInput?.length) {
    // this.$refs.dropdownSearchInput?.[0].focus();
    // }
    // });
    // }
    // },
    closeTextSelectDropdown() {
      this.showDropdown = false;
      this.dropdownSearchQuery = ""; // Reset search query
    },

    handleClickOutside(event) {
      if (
        !event.target.closest(".country-dropdown-wrapper") &&
        this.showCountryDropdown
      ) {
        this.closeCountryDropdown();
      }
      if (
        !event.target.closest(".text-select-dropdown-wrapper") &&
        this.showDropdown
      ) {
        this.closeTextSelectDropdown();
      }
      if (!event.target.closest(".select-edit-dropdown-wrapper")) {
        // Close all select-edit dropdowns
        Object.keys(this.showSelectEditDropdown).forEach((key) => {
          this.showSelectEditDropdown[key] = false;
        });
        this.dropdownSearchQuery = "";
      }
      if (
        !event.target.closest(".country-edit-dropdown-wrapper") &&
        this.showCountryEditDropdown
      ) {
        this.closeCountryEditDropdown();
      }
      // Close phone dropdowns when clicking outside
      if (!event.target.closest(".phone-dropdown-wrapper")) {
        if (this.isOpen) {
          this.isOpen = false;
          this.countrySearchQuery = "";
        }
        // Close all custom phone dropdowns
        Object.keys(this.isCustomPhoneOpen).forEach((key) => {
          this.isCustomPhoneOpen[key] = false;
        });
        this.customPhoneCountrySearchQuery = {};

        Object.keys(this.isCustomPhoneEditOpen).forEach((key) => {
          this.isCustomPhoneEditOpen[key] = false;
        });
        this.customPhoneEditCountrySearchQuery = {};
      }
    },

    handleKeyDown(event) {
      // Close dropdown dengan ESC key
      if (event.key === "Escape" && this.showCountryDropdown) {
        this.closeCountryDropdown();
      }
      if (event.key === "Escape" && this.showDropdown) {
        this.closeTextSelectDropdown();
      }
      if (event.key === "Escape") {
        // Close all select-edit dropdowns on Escape
        Object.keys(this.showSelectEditDropdown).forEach((key) => {
          this.showSelectEditDropdown[key] = false;
        });
        this.dropdownSearchQuery = "";
      }
      if (event.key === "Escape" && this.showCountryEditDropdown) {
        this.closeCountryEditDropdown();
      }
      // Close all custom phone dropdowns on Escape
      if (event.key === "Escape") {
        Object.keys(this.isCustomPhoneOpen).forEach((key) => {
          this.isCustomPhoneOpen[key] = false;
        });
        this.customPhoneCountrySearchQuery = {};

        Object.keys(this.isCustomPhoneEditOpen).forEach((key) => {
          this.isCustomPhoneEditOpen[key] = false;
        });
        this.customPhoneEditCountrySearchQuery = {};
      }
    },

    async loadCountries() {
      try {
        const isDe = this.$i18n.locale === "de";
        const cacheKey = "default";
        const url = "/countries.json";

        let data: any[];

        if (__countriesRawCache[cacheKey]) {
          data = __countriesRawCache[cacheKey] as any[];
        } else {
          if (!__countriesRawPromise[cacheKey]) {
            __countriesRawPromise[cacheKey] = fetch(url)
              .then((res) => res.json())
              .then((json) => {
                __countriesRawCache[cacheKey] = json;
                __countriesRawPromise[cacheKey] = null;
                return json;
              })
              .catch((err) => {
                __countriesRawPromise[cacheKey] = null;
                throw err;
              });
          }
          data = (await __countriesRawPromise[cacheKey]) as any[];
        }

        const mapped = data.map((c: any) => ({
          label: isDe ? c.label_de : c.label,
          value: c.value,
          code: `+${c.value}`,
          image: c.image,
          image_url: c.image_url,
        }));
        const uniqMap = new Map();
        for (const item of mapped) {
          const key = `${item.label}|${item.value}`;
          if (!uniqMap.has(key)) uniqMap.set(key, item);
        }
        this.countries = Array.from(uniqMap.values());
        // Prefer bound country_code from the parent model if available; otherwise keep current/Germany/first
        const synced = this.tryInitSelectedCountry();
        if (!synced) {
          const currentCode = this.selectedCountry?.code;
          let initial =
            this.countries.find((c) => c.code === currentCode) ||
            this.countries.find((c) => c.label === "Germany") ||
            this.countries[0];
          if (initial) {
            this.selectedCountry = initial;
          }
        }
      } catch (e) {
        console.warn("Failed to load countries.json", e);
        // Fallback minimal set to keep form functional
        const fallback = [
          {
            label: "Germany",
            value: "49",
            code: "+49",
            image: "🇩🇪",
            image_url: "/flags/germany.png",
          },
          {
            label: "France",
            value: "33",
            code: "+33",
            image: "🇫🇷",
            image_url: "/flags/france.png",
          },
          {
            label: "United Kingdom",
            value: "44",
            code: "+44",
            image: "🇬🇧",
            image_url: "/flags/united-kingdom.png",
          },
        ];
        this.countries = fallback as any;
        // Prefer bound country_code from the parent model if available; otherwise keep current/Germany/first
        const synced = this.tryInitSelectedCountry();
        if (!synced) {
          const currentCode = this.selectedCountry?.code;
          let initial =
            fallback.find((c) => c.code === currentCode) ||
            fallback.find((c) => c.label === "Germany") ||
            fallback[0];
          if (initial) {
            this.selectedCountry = initial as any;
          }
        }
      }
    },

    uniqueByLabelValue(list) {
      const m = new Map();
      for (const c of list) {
        const key = `${c.label}|${c.value}`;
        if (!m.has(key)) m.set(key, c);
      }
      return Array.from(m.values());
    },
    selectCountry(countryCodeKey: string, country) {
      this.selectedCountry = country;
      this.selected[countryCodeKey] = country.code;
      this.isOpen = false;
    },
    formatIn(model: string) {
      this.selected[model] = this.$helper.removeFormat(this.selected[model]);
    },
    formatOut(model: string) {
      this.selected[model] = this.$helper.formatNumber(this.selected[model]);
    },
    onAmountInput(event: Event, model: string) {
      const input = event.target as HTMLInputElement;
      const val = input.value ?? "";
      this.amountDisplay = { ...(this.amountDisplay || {}), [model]: val };

      // Empty input -> keep model null (do not coerce to 0)
      if (val.trim() === "") {
        this.selected[model] = null;
      } else {
        const num = this.parseAmount(val);
        this.selected[model] = isNaN(num) ? null : num;
      }
      // mark as touched so initial empty suppression no longer applies
      this.amountTouched = { ...(this.amountTouched || {}), [model]: true };
    },
    onInput(event: Event, model: string) {
      const input = event.target as HTMLInputElement;
      const val = input.value ?? "";
      const num = this.parseAmount(val);
      this.selected[model] = isNaN(num) ? 0 : num;
    },
    onNumberInput(event: Event, model: string) {
      const input = event.target as HTMLInputElement;
      const val = input.value ?? "";
      this.numberDisplay = { ...(this.numberDisplay || {}), [model]: val };
      const num = this.parseAmount(val);
      this.selected[model] = isNaN(num) ? 0 : num;
    },
    onNumberBlur(model: string) {
      const raw =
        (this.numberDisplay && this.numberDisplay[model]) ??
        this.selected?.[model] ??
        "";
      const s = String(raw).trim();
      if (!s) {
        this.numberDisplay = { ...(this.numberDisplay || {}), [model]: "" };
        return;
      }
      const num = this.parseAmount(s);
      if (isNaN(num)) {
        this.numberDisplay = { ...(this.numberDisplay || {}), [model]: "" };
        return;
      }
      const intStr = Math.round(num).toString();
      const formatted = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // add "three dots" thousands separators
      this.numberDisplay = {
        ...(this.numberDisplay || {}),
        [model]: formatted,
      };
    },
    onNumberFocus(model: string) {
      const raw = this.selected?.[model];
      this.numberDisplay = {
        ...(this.numberDisplay || {}),
        [model]: raw === undefined || raw === null ? "" : String(raw),
      };
    },
    selectData(data: any, key: string, model: string) {
      this.selected[model] = data[key];
      this.showDropdown = false;
    },

    // Helpers for select-edit
    getSelectEditDisplay(item: any) {
      const val = this.selected?.[item.model];
      if (val === undefined || val === null || val === "") return "";
      const list = item.list || [];
      if (Array.isArray(list) && list.length > 0) {
        if (typeof list[0] === "object") {
          const valueKey = item.value ?? "value";
          const displayKey = item.display ?? "label";
          const found = list.find(
            (it: any) => (it?.[valueKey] ?? it?.value ?? it?.id) === val
          );
          return found
            ? (found[displayKey] ?? found.label ?? found.name ?? String(val))
            : String(val);
        } else {
          // string array
          return String(val);
        }
      }
      return String(val);
    },
    filteredSelectOptions(item: any) {
      const q = (this.dropdownSearchQuery || "").trim().toLowerCase();
      const list = Array.isArray(item.list) ? item.list : [];
      if (!q) return list.slice(0, 20);
      return list
        .filter((opt: any) => {
          if (typeof opt === "string") {
            return opt.toLowerCase().includes(q);
          } else {
            const displayKey = item.display ?? "label";
            const disp = (opt?.[displayKey] ?? opt?.label ?? opt?.name ?? "")
              .toString()
              .toLowerCase();
            return disp.includes(q);
          }
        })
        .slice(0, 20);
    },
    selectSelectEdit(opt: any, item: any) {
      if (typeof opt === "string") {
        this.selected[item.model] = opt;
      } else {
        const valueKey = item.value ?? "value";
        this.selected[item.model] =
          opt?.[valueKey] ?? opt?.value ?? opt?.id ?? "";
      }
      if (item.action) {
        this.$emit("change", item.action);
      }
    },

    startEditing(index, item) {
      const key = item.model;
      this.editing[key] = true;
      this.editingValues[key] = this.selected[item.model] ?? "";
      this.$emit("update-read", { index, value: false });
    },
    finishEditing(index, item) {
      const key = item.model;
      const raw = this.editingValues[key];

      if (item.type === "currency-edit") {
        if (raw === "" || raw === null || raw === undefined) {
          this.selected[item.model] = null;
        } else {
          const num = Number(raw);
          this.selected[item.model] = isNaN(num) ? null : num;
        }
      } else if (item.type === "number-edit") {
        // Use robust parser so inputs like "1.234.567" work, then keep numeric model
        const num = this.parseAmount(String(raw ?? ""));
        this.selected[item.model] = isNaN(num) ? 0 : num;
      } else {
        this.selected[item.model] = raw;
      }

      this.editing[key] = false;

      if (item.action) {
        this.$emit("change", item.action);
      }

      this.$emit("update-read", { index, value: true });
    },
    formatDate(date: string) {
      if (!date) return "";
      const d = new Date(date);
      if (isNaN(d as any)) return "";
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}.${month}.${year}`;
    },
    handleManualInput(event, modelKey) {
      const val = event.target.value;
      const regex = /^(\d{2})\.(\d{2})\.(\d{4})$/;
      if (regex.test(val)) {
        const [_, dd, mm, yyyy] = val.match(regex);
        const parsedDate = new Date(`${yyyy}-${mm}-${dd}`);
        if (!isNaN(parsedDate.getTime())) {
          this.selected[modelKey] = parsedDate;
        }
      }
    },

    onNativeDateSelect(event: Event) {
      const input = event.target as HTMLInputElement;
      const model = input.dataset.model;
      const value = input.value; // Format: YYYY-MM-DD
      if (model) this.selected.value[model] = value;
    },
    moveLocation({ lat, lng }) {
      this.$emit("moveLocation", { lat, lng });
    },
    validateEmail(model: string) {
      const email = this.selected[model];
      this.form.map((i) => {
        if (i.model === model && email != "") {
          i.error = null;
        }
      });
      if (email != "") {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
      } else {
        return true;
      }
    },
    async submit() {
      // Ensure numeric fields are numbers (no thousand separators) before emitting
      try {
        this.normalizeNumericModels();
      } catch {}
      if (this.validation) {
        const result = validateForm(this.form, this.selected);
        if (!result) {
          return;
        }
      }
      this.$emit(this.action, this.selected);
    },
    async change(action) {
      this.$emit(action, this.selected);
    },
    async openGallery() {
      this.$emit("openGallery");
    },
    isNumber(event) {
      const charCode = event.which ? event.which : event.keyCode;
      if (charCode > 31 && (charCode < 48 || charCode > 57)) {
        event.preventDefault();
      }
    },
    focusOut(current, formatted, evt) {
      // Extract raw string from the display field
      const rawStr = String(this.selected[formatted] ?? "")
        .replace(/[^\d\.,]/g, "")
        .trim();

      // If empty -> keep model null and clear display
      if (!rawStr) {
        this.selected[current] = null;
        this.selected[formatted] = "";
        evt.target.value = "";
        return;
      }

      // Parse using robust parser; if invalid, keep null and clear display
      const num = this.parseAmount(rawStr);
      if (isNaN(num)) {
        this.selected[current] = null;
        this.selected[formatted] = "";
        evt.target.value = "";
        return;
      }

      // Save numeric model and format display (keeping previous thousand-grouping behavior)
      this.selected[current] = num;
      const format = num
        .toFixed(0)
        .replace(/(\d)(?=(\d{3})+(?:\.\d+)?$)/g, "$1.");

      this.selected[formatted] = format;
      evt.target.value = format;
    },
    focusIn(current, formatted, evt) {
      // Unformat display value before user starts modifying it
      const format = (this.selected[current] ?? "").toString();
      this.selected[formatted] = format;
      evt.target.value = format;

      // Mark this currency model as touched so we no longer hide zeros after first focus
      this.currencyTouched = {
        ...(this.currencyTouched || {}),
        [current]: true,
      };
    },
    previewFiles(model, extension, extArr, event) {
      try {
        const file = event.target.files[0];
        const ext = file.name.split(".").pop().toLowerCase();
        if (!extArr.find((e) => e == ext)) {
          alert("Wrong extension!!");
          event.target.value = "";
          return;
        }
        this.selected[model] = file;
        this.selected[extension] = ext;

        if (["png", "jpg", "jpeg", "gif"].includes(ext)) {
          const reader = new FileReader();
          reader.onload = (e) => {
            this.imagePreview = e.target.result; // Set the image preview URL
          };
          reader.readAsDataURL(file);
        } else {
          this.imagePreview = null;
        }
      } catch (err) {
        console.warn("errorImagePreview", err);
      }
    },
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    selectCountryType(country: string, model: string) {
      this.selected[model] = country;
    },
    checkString(variable) {
      let isString = typeof variable === "string";
      let isStringArray =
        Array.isArray(variable) &&
        variable.every((item) => typeof item === "string");

      if (isString) {
        return variable;
      } else if (isStringArray) {
        return variable[variable.length - 1];
      }
    },
    submitDraw(result) {
      this.$emit("submitDraw", result);
    },
    updateDialCode() {
      const country = this.countries.find(
        (c) => c.code === this.selectedCountry.code
      );
      if (country) {
        this.selectedCountry = country;
      }
    },
    formatDecimal(value: any, decimals = 2): string {
      if (value === null || value === undefined || value === "") {
        return (0).toFixed(decimals);
      }

      // Try to parse number
      const num = Number(value);

      if (isNaN(num)) {
        return (0).toFixed(decimals);
      }

      return num.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    },
    // Format integer with "three dots" thousands separators (e.g., 1234567 -> 1.234.567)
    formatThousandsDot(value: any): string {
      if (value === null || value === undefined || value === "") return "";
      const num = Number(
        this.parseAmount ? this.parseAmount(String(value)) : value
      );
      if (isNaN(num)) return String(value);
      const intStr = Math.round(num).toString();
      return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },
    phoneEditDisplay(item: any): string {
      const dial =
        (this.selected?.[item.country_code] as string) ||
        (this.selectedCountry?.code as string) ||
        "";
      const number = (this.selected?.[item.model] as string) || "";
      const composed = `${dial ? dial + " " : ""}${number}`;
      // Fallbacks to translated placeholders when empty
      return (
        composed ||
        (this.$t?.(item.place) as string) ||
        (this.$t?.("Click to edit") as string) ||
        ""
      );
    },
    borderClass(model: string) {
      const v = this.selected?.[model];
      if (this.focusMap?.[model]) return "border-primary";
      const hasValue = this.hasNonEmpty(v);
      return hasValue ? "border-black" : "border-gray-300";
    },
    borderClassByValue(val: any, key?: string) {
      if (key && this.focusMap?.[key]) return "border-primary";
      const hasValue = this.hasNonEmpty(val);
      return hasValue ? "border-black" : "border-gray-300";
    },
    hasNonEmpty(val: any) {
      if (val === undefined || val === null) return false;
      if (typeof val === "string") return val.trim().length > 0;
      if (typeof val === "number") return !isNaN(val);
      if (Array.isArray(val)) return val.length > 0;
      if (val instanceof Date) return !isNaN(val.getTime());
      if (typeof val === "object") return Object.keys(val).length > 0;
      return !!val;
    },
    handleFocus(model: string) {
      this.focusMap = { ...(this.focusMap || {}), [model]: true };
    },
    handleBlur(model: string) {
      this.focusMap = { ...(this.focusMap || {}), [model]: false };
    },
    handleFocusKey(key: string) {
      this.focusMap = { ...(this.focusMap || {}), [key]: true };
    },
    handleBlurKey(key: string) {
      this.focusMap = { ...(this.focusMap || {}), [key]: false };
    },

    // Initialize formatted displays for all amount inputs (without changing raw selected values)
    initAmountDisplays() {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        for (const it of items) {
          if (!it || it.type !== "amount" || !it.model) continue;
          // Skip while focused/being edited
          if (this.focusMap && this.focusMap[it.model]) continue;

          const raw = this.selected?.[it.model];
          const touched = !!(
            this.amountTouched && this.amountTouched[it.model]
          );

          let displayVal = "";
          if (raw === null || raw === undefined || raw === "") {
            displayVal = "";
          } else if (!touched && this.isZeroLike(raw)) {
            displayVal = "";
          } else {
            displayVal = this.$helper.formatDecimal(raw);
          }

          this.amountDisplay = {
            ...(this.amountDisplay || {}),
            [it.model]: displayVal,
          };
        }
      } catch {}
    },

    // Initialize default formatted displays for number inputs with "three dots"
    initNumberDisplays() {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        for (const it of items) {
          if (!it || it.type !== "number" || !it.model) continue;
          // Skip while focused/being edited
          if (this.focusMap && this.focusMap[it.model]) continue;

          const raw = this.selected?.[it.model];
          if (raw === null || raw === undefined || raw === "") {
            this.numberDisplay = {
              ...(this.numberDisplay || {}),
              [it.model]: "",
            };
            continue;
          }

          const num = this.parseAmount
            ? this.parseAmount(String(raw))
            : Number(raw);
          if (isNaN(num)) {
            this.numberDisplay = {
              ...(this.numberDisplay || {}),
              [it.model]: "",
            };
            continue;
          }

          const intStr = Math.round(num).toString();
          const formatted = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
          this.numberDisplay = {
            ...(this.numberDisplay || {}),
            [it.model]: formatted,
          };
        }
      } catch {}
    },

    getClass(item, showCountryDropdown) {
      return [
        this.borderClass(item.model),
        showCountryDropdown ? "border-primary" : "",
      ].join("");
    },
    // Display helper for type 'currency': empty when initial value is zero-like and untouched
    currencyDisplayValue(item: any): string {
      try {
        const model = item?.model;
        const val = this.selected?.[model];
        const touched = !!(this.currencyTouched && this.currencyTouched[model]);

        // If not touched yet and zero-like (0, '0', '0.00', etc.), display empty
        if (!touched && this.isZeroLike(val)) {
          return "";
        }
        // Otherwise display current value as-is
        return val === undefined || val === null ? "" : String(val);
      } catch {
        return "";
      }
    },

    // Zero-like check using robust amount parser
    isZeroLike(val: any): boolean {
      if (val === undefined || val === null) return true;
      const s = String(val).trim();
      if (s === "") return true;
      const num = this.parseAmount ? this.parseAmount(s) : Number(s);
      return !isNaN(num) && num === 0;
    },
    onAmountFocus(model: string) {
      // Show raw number (with dot decimal) during editing
      const raw = this.selected?.[model];
      this.amountDisplay = {
        ...(this.amountDisplay || {}),
        [model]: raw === undefined || raw === null ? "" : String(raw),
      };
      // Mark currency as touched as well (consistency)
      this.currencyTouched = { ...(this.currencyTouched || {}), [model]: true };
      // Mark amount as touched to stop initial-empty masking
      this.amountTouched = { ...(this.amountTouched || {}), [model]: true };
    },
    onAmountBlur(model: string) {
      // Keep selected as raw number (no thousand separators), only change display
      const raw = this.selected?.[model];
      this.amountDisplay = {
        ...(this.amountDisplay || {}),
        [model]:
          raw === null || raw === undefined || raw === ""
            ? ""
            : this.$helper.formatDecimal(raw),
      };
      // Mark touched to avoid blanking zero afterwards
      this.currencyTouched = { ...(this.currencyTouched || {}), [model]: true };
      this.amountTouched = { ...(this.amountTouched || {}), [model]: true };
    },

    // Allow digits, comma, dot and common control keys for amount inputs
    isAmountChar(event) {
      const charCode = event.which ? event.which : event.keyCode;
      // Allow control/navigation keys
      if (
        [0, 8, 9, 13, 27].includes(charCode) ||
        (charCode >= 37 && charCode <= 40)
      )
        return;
      // digits 0-9
      if (charCode >= 48 && charCode <= 57) return;
      // comma (,) or dot (.)
      if (charCode === 44 || charCode === 46) return;
      event.preventDefault();
    },

    // Robust parser: handles "57.000.000,00" and "57000000.00" and plain digits
    parseAmount(val: string): number {
      if (val == null) return NaN;
      let s = String(val).trim();
      if (!s) return NaN;
      // Remove spaces
      s = s.replace(/\s+/g, "");

      const hasComma = s.includes(",");
      const dotCount = (s.match(/\./g) || []).length;

      if (hasComma && dotCount >= 1) {
        // Typical de-DE: thousand '.' and decimal ','
        // remove thousand dots, convert comma to dot
        s = s.replace(/\./g, "").replace(",", ".");
      } else if (hasComma) {
        // Only comma present -> treat as decimal separator
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        // No comma present; could be plain digits or dot-decimal or dots as thousands
        if (dotCount > 1) {
          // multiple dots -> treat all as thousand separators, remove them
          s = s.replace(/\./g, "");
        } else {
          // single dot -> treat as decimal point (leave it)
          // nothing to do
        }
      }
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    },

    // Normalize all 'amount' models to pure numbers (no separators) before submit
    normalizeAmountModels() {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        for (const it of items) {
          if (!it || it.type !== "amount" || !it.model) continue;
          const val = this.selected?.[it.model];
          if (val === null || val === undefined || String(val).trim() === "") {
            (this.selected as any)[it.model] = null;
          } else {
            const num = this.parseAmount(String(val));
            (this.selected as any)[it.model] = isNaN(num) ? null : num;
          }
        }
      } catch {}
    },
    // Normalize 'amount', 'number', and 'currency' models to numbers before submit
    normalizeNumericModels() {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        for (const it of items) {
          if (!it || !it.model) continue;

          const val = this.selected?.[it.model];

          if (it.type === "amount" || it.type === "currency") {
            if (
              val === null ||
              val === undefined ||
              String(val).trim() === ""
            ) {
              (this.selected as any)[it.model] = null;
            } else {
              const num = this.parseAmount(String(val));
              (this.selected as any)[it.model] = isNaN(num) ? null : num;
            }
          } else if (it.type === "number") {
            const num = this.parseAmount(String(val ?? ""));
            (this.selected as any)[it.model] = isNaN(num) ? 0 : num;
          }
        }
      } catch {}
    },

    // Get current time in HH:MM format for time input max value
    getCurrentTime(): string {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    },

    // Sync dial code from bound model (e.g., selected.country_code) into selectedCountry
    getPhoneCountryKey(): string | null {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        const found = items.find(
          (i: any) =>
            i &&
            (i.type === "phone" || i.type === "phone-edit") &&
            i.country_code
        );
        return found ? (found.country_code as string) : null;
      } catch {
        return null;
      }
    },
    normalizeDialCode(code: string): string {
      return String(code || "").replace(/[^0-9]/g, "");
    },
    tryInitSelectedCountry(): boolean {
      try {
        if (!this.countries || this.countries.length === 0) return false;
        const key = this.getPhoneCountryKey();
        if (!key) return false;
        const dial = (this.selected && (this.selected as any)[key]) as string;
        if (!dial) return false;

        const digits = this.normalizeDialCode(dial);
        if (!digits) return false;

        const match = (this.countries as any[]).find((c: any) => {
          const codeDigits =
            this.normalizeDialCode(c.code) || String(c.value || "");
          return codeDigits === digits;
        });

        if (match) {
          this.selectedCountry = match;
          // Normalize the stored dial code to include '+' prefix
          if (this.selected && (this.selected as any)) {
            (this.selected as any)[key] = match.code;
          }
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },

    // Custom Phone methods
    toggleCustomPhoneDropdown(model: string) {
      this.isCustomPhoneOpen = {
        ...this.isCustomPhoneOpen,
        [model]: !this.isCustomPhoneOpen[model],
      };
    },
    toggleCustomPhoneEditDropdown(model: string) {
      this.isCustomPhoneEditOpen = {
        ...this.isCustomPhoneEditOpen,
        [model]: !this.isCustomPhoneEditOpen[model],
      };
    },
    selectCustomPhoneCountry(model: string, country: any) {
      this.customPhoneSelectedCountry = {
        ...this.customPhoneSelectedCountry,
        [model]: country,
      };
      this.isCustomPhoneOpen = {
        ...this.isCustomPhoneOpen,
        [model]: false,
      };
      this.updateCustomPhone(model);
    },
    selectCustomPhoneEditCountry(model: string, country: any) {
      this.customPhoneEditSelectedCountry = {
        ...this.customPhoneEditSelectedCountry,
        [model]: country,
      };
      this.isCustomPhoneEditOpen = {
        ...this.isCustomPhoneEditOpen,
        [model]: false,
      };
      this.updateCustomPhoneEdit(model);
    },
    updateCustomPhone(model: string) {
      const country = this.getCustomPhoneSelectedCountry(model);
      const dialCode = country?.code || "";
      const number = this.customPhoneNumber[model] || "";
      this.selected[model] = number ? `${dialCode} ${number}` : "";
    },
    updateCustomPhoneEdit(model: string) {
      const country = this.getCustomPhoneEditSelectedCountry(model);
      const dialCode = country?.code || "";
      const number = this.customPhoneEditNumber[model] || "";
      this.editingValues[model] = number ? `${dialCode} ${number}` : "";
    },
    finishEditingCustomPhone(index: number, item: any) {
      const key = item.model;
      const country = this.getCustomPhoneEditSelectedCountry(key);
      const dialCode = country?.code || "";
      const number = this.customPhoneEditNumber[key] || "";
      this.selected[item.model] = number ? `${dialCode} ${number}` : "";

      this.editing[key] = false;

      if (item.action) {
        this.$emit("change", item.action);
      }

      this.$emit("update-read", { index, value: true });
    },
    getFilteredCustomPhoneCountries(model: string) {
      const q = (this.customPhoneCountrySearchQuery[model] || "")
        .trim()
        .toLowerCase();
      const qDigits = q.replace(/[^0-9]/g, "");
      const list = !q
        ? this.countries
        : this.countries.filter((c) => {
            const label = (c.label || "").toLowerCase();
            const labelMatch = label.includes(q);
            const codeStr = (c.value || c.code || "").toString();
            const codeDigits = codeStr.replace(/[^0-9]/g, "");
            const plusCode = (c.code || "").toString().toLowerCase();
            const codeMatch = qDigits ? codeDigits.startsWith(qDigits) : false;
            const plusMatch = q.startsWith("+")
              ? plusCode.startsWith(q)
              : false;
            return labelMatch || codeMatch || plusMatch;
          });
      return this.uniqueByLabelValue(list);
    },
    getFilteredCustomPhoneEditCountries(model: string) {
      const q = (this.customPhoneEditCountrySearchQuery[model] || "")
        .trim()
        .toLowerCase();
      const qDigits = q.replace(/[^0-9]/g, "");
      const list = !q
        ? this.countries
        : this.countries.filter((c) => {
            const label = (c.label || "").toLowerCase();
            const labelMatch = label.includes(q);
            const codeStr = (c.value || c.code || "").toString();
            const codeDigits = codeStr.replace(/[^0-9]/g, "");
            const plusCode = (c.code || "").toString().toLowerCase();
            const codeMatch = qDigits ? codeDigits.startsWith(qDigits) : false;
            const plusMatch = q.startsWith("+")
              ? plusCode.startsWith(q)
              : false;
            return labelMatch || codeMatch || plusMatch;
          });
      return this.uniqueByLabelValue(list);
    },
    getCustomPhoneSelectedCountry(model: string) {
      return (
        this.customPhoneSelectedCountry[model] || {
          code: "+49",
          label: "Germany",
          image_url: "/flags/germany.png",
        }
      );
    },
    getCustomPhoneEditSelectedCountry(model: string) {
      return (
        this.customPhoneEditSelectedCountry[model] || {
          code: "+49",
          label: "Germany",
          image_url: "/flags/germany.png",
        }
      );
    },
    initCustomPhoneFields() {
      try {
        const items = Array.isArray(this.form) ? (this.form as any[]) : [];
        for (const it of items) {
          if (!it || !it.model) continue;

          if (it.type === "custom_phone" || it.type === "custom_phone-edit") {
            const fullPhone = this.selected?.[it.model] || "";
            if (fullPhone && typeof fullPhone === "string") {
              const parts = fullPhone.trim().split(/\s+/);
              if (parts.length >= 1) {
                const dialCode = parts[0];
                const number = parts.slice(1).join("");

                // Find matching country
                const match = this.countries.find(
                  (c: any) => c.code === dialCode
                );

                if (it.type === "custom_phone") {
                  if (match) {
                    this.customPhoneSelectedCountry = {
                      ...this.customPhoneSelectedCountry,
                      [it.model]: match,
                    };
                  }
                  this.customPhoneNumber = {
                    ...this.customPhoneNumber,
                    [it.model]: number,
                  };
                } else if (it.type === "custom_phone-edit") {
                  if (match) {
                    this.customPhoneEditSelectedCountry = {
                      ...this.customPhoneEditSelectedCountry,
                      [it.model]: match,
                    };
                  }
                  this.customPhoneEditNumber = {
                    ...this.customPhoneEditNumber,
                    [it.model]: number,
                  };
                  if (!it.read) {
                    this.editingValues[it.model] = fullPhone;
                  }
                }
              }
            }
          }
        }
      } catch (err) {
        console.warn("Error initializing custom phone fields", err);
      }
    },
  },
});
</script>

<style>
.ck-editor__editable_inline {
  max-height: 600px !important;
  min-height: 300px !important;
  border: 1px solid black;
}

.divider {
  border: 1px solid black;
}
</style>
