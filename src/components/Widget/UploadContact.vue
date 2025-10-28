<template>
  <div>
    <!-- Error Message Banner -->
    <div
      v-if="errorMessage"
      class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start justify-between"
    >
      <div class="flex-1">
        <p class="text-red-600 font-medium">
          {{ $t(errorMessage) }}
        </p>
        <p class="text-red-500 text-sm mt-1">[{{ errorFileName }}]</p>
      </div>
      <button
        @click="
          errorMessage = '';
          errorFileName = '';
        "
        class="text-red-600 hover:text-red-800"
      >
        <WidgetIcon icon="x" class="w-5 h-5" />
      </button>
    </div>

    <div
      class="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col text-center cursor-pointer hover:bg-gray-50 transition relative"
      :class="status == 'idle' ? 'justify-center items-center' : ''"
      @click="handleClick"
      @dragover.prevent
      @drop.prevent="handleDrop"
    >
      <div v-if="status === 'idle'" class="bg-gray-200 rounded-full p-3 mb-3">
        <WidgetIcon :icon="'cloudUpload'" class="w-6 h-6 text-gray-600" />
      </div>

      <div
        v-else
        class="w-full rounded-md p-3 flex justify-between items-center space-x-3"
      >
        <div class="flex items-center">
          <div
            class="flex-shrink-0 bg-rose-100 rounded-full w-10 h-10 flex items-center justify-center"
          >
            <WidgetIcon
              v-if="status === 'success'"
              :icon="'File'"
              class="text-[#AD5160] w-5 h-5"
            />
            <div v-else class="w-5 h-5">
              <WidgetSpinner class="w-full h-full" />
            </div>
          </div>
          <div class="text-left ml-2">
            <p class="text-sm text-gray-800 font-medium truncate">
              {{ uploadedFileName }}
            </p>
            <p class="text-xs text-gray-500">
              {{ uploadedFileSize }} – {{ uploadProgress }}%
              {{ $t("uploaded") }}
            </p>
          </div>
        </div>
        <div>
          <WidgetIcon icon="x" @click="resetUpload" />
        </div>
      </div>

      <template v-if="status === 'idle'">
        <p class="font-sm text-gray-400">
          <span class="text-[#AD5160]">{{ $t("Widget.Upload.1") }}</span>
          {{ $t("or drag and drop") }}
        </p>
        <p class="text-gray-400 text-xs mt-1">
          {{ extension ? extension : ".csv, .xlsx, .txt" }}
        </p>
      </template>

      <input
        ref="fileInput"
        type="file"
        accept=".csv,.xlsx,.pdf,.doc,.docx"
        class="hidden"
        @change="handleFileChange"
        multiple
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";
import api from "~/api/index";
export default defineComponent({
  name: "FileUploader",
  mixins: [api],
  props: {
    extension: String,
    url: {
      type: String,
      default: "",
    },
    contact_type: {
      type: String as PropType<
        | "pharmacy"
        | "general-newsletter"
        | "supplier"
        | "pharmacy-database"
        | "community"
      >,
      default: "pharmacy",
    },
  },
  data() {
    return {
      fileInput: null as HTMLInputElement | null,
      status: "idle" as "idle" | "uploading" | "success",
      uploadedFileName: "",
      uploadedFileSize: "",
      uploadProgress: 0,
      uploadInterval: null as null | number,
      errorMessage: "",
      errorFileName: "",
    };
  },
  methods: {
    resetUpload() {
      this.status = "idle";
      this.uploadedFileName = "";
      this.uploadedFileSize = "";
      this.uploadProgress = 0;

      if (this.fileInput) {
        this.fileInput.value = "";
      }
    },
    triggerFileInput() {
      this.fileInput?.click();
    },
    formatBytes(bytes: number): string {
      if (bytes === 0) return "0 KB";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    },
    async Upload(files: File[]) {
      // Validate file format
      const allowedExtensions = [
        ".csv",
        ".xlsx",
        ".pdf",
        ".doc",
        ".docx",
        ".txt",
      ];
      const fileName = files[0]?.name || "";
      const fileExtension = fileName
        .substring(fileName.lastIndexOf("."))
        .toLowerCase();

      if (!allowedExtensions.includes(fileExtension)) {
        this.errorMessage = "Check your file format.";
        this.errorFileName = fileName;
        this.status = "idle";
        return;
      }

      // Validate file size (20MB = 20 * 1024 * 1024 bytes)
      const maxFileSize = 20 * 1024 * 1024; // 20MB in bytes
      const fileSize = files[0]?.size || 0;

      if (fileSize > maxFileSize) {
        this.errorMessage = "The file exceeds the maximum size of 20MB.";
        this.errorFileName = fileName;
        this.status = "idle";
        return;
      }

      // Clear any previous errors
      this.errorMessage = "";
      this.errorFileName = "";

      this.status = "uploading";
      this.uploadedFileName = fileName;
      this.uploadedFileSize = this.formatBytes(files[0]?.size || 0);
      this.uploadProgress = 0;

      const formData = new FormData();

      formData.append("contact_type", this.contact_type);

      files.forEach((file) => {
        formData.append("contact_file", file);
      });

      try {
        const res = await this.$axios.post(this.url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: localStorage.getItem("token"),
          },
          onUploadProgress: (progressEvent: any) => {
            if (progressEvent.total) {
              this.uploadProgress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
            }
          },
        });

        if (res.status) {
          this.status = "success";
          this.$emit("action", res.data.data);
        } else {
          this.status = "idle";
          this.errorMessage = "Check your file format.";
          this.errorFileName = fileName;
        }
      } catch (err: any) {
        this.status = "idle";
        this.errorMessage = "Check your file format.";
        this.errorFileName = fileName;
        console.error("Upload error", err);
      }
    },
    handleFileChange(e: Event) {
      const target = e.target as HTMLInputElement;
      const files = target.files ? Array.from(target.files) : [];
      if (files.length > 0) {
        this.Upload(files);
      }
    },
    handleDrop(e: DragEvent) {
      const files = e.dataTransfer?.files
        ? Array.from(e.dataTransfer.files)
        : [];
      if (files.length > 0) {
        this.Upload(files);
      }
    },
    handleClick() {
      if (this.status == "idle") {
        this.triggerFileInput();
      }
    },
  },
  mounted() {
    this.fileInput = this.$refs.fileInput as HTMLInputElement;
  },
});
</script>
