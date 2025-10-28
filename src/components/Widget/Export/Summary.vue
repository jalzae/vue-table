<template>
  <div>
    <div class="card">
      <h2 class="text-xl font-semibold">{{ $t("Summary") }}</h2>
      <p class="mb-4 text-sm text-gray-500">
        {{
          $t(
            "Final review before creating your Newsletter Content. Make adjustments, or move on to content creation."
          )
        }}
      </p>

      <!-- Selected Recipients -->
      <div class="relative w-full p-4 rounded">
        <p class="mb-1 font-bold text-gray-900">
          {{ $t("Selected Recipients") }}
        </p>
        <div
          class="inline-flex items-center justify-between w-full p-3 text-sm font-medium text-gray-700 rounded bg-gray-50"
        >
          <span>{{ selectedData.title }}</span>
          <button
            @click="$emit('back', 0)"
            class="focus:outline-none text-black"
          >
            <WidgetIcon @click="$emit('back', 0)" icon="edit" />
          </button>
        </div>
      </div>

      <div class="relative w-full p-4 rounded">
        <p class="mb-1 font-bold text-gray-900">
          {{ $t("Selected Filter") }}
        </p>

        <div class="p-3 bg-gray-50 rounded-md relative">
          <!-- ✅ Single edit icon (always top-right) -->
          <button
            @click="$emit('back', 1)"
            class="absolute top-2 right-3 focus:outline-none"
          >
            <WidgetIcon icon="edit" @click="$emit('back', 1)" />
          </button>

          <div
            v-if="!filterName && filters.length < 1"
            class="flex items-center"
          >
            <span class="ml-4 font-bold text-gray-600">-</span>
          </div>

          <div v-else>
            <div v-if="filterName" class="mb-4">
              <span class="font-bold text-gray-800">
                {{ $t("Filter Name") }}:<br />
                <span class="ml-4 font-medium text-gray-600">
                  {{ filterName !== "" ? filterName : "-" }}
                </span>
              </span>
            </div>

            <div v-if="filters.length > 0">
              <p class="mb-2 font-bold text-gray-700">
                {{ $t("Filter Details") }}:
              </p>
              <ul
                class="ml-4 space-y-1 font-normal text-gray-600 list-disc list-inside"
                v-html="$helper.renderFiltersHtml(filters)"
              ></ul>
            </div>
          </div>
        </div>
      </div>

      <div class="relative w-full p-4 rounded">
        <p class="mb-1 font-bold text-gray-900">
          {{ $t("Newsletter Channel") }}
        </p>
        <div class="flex justify-between p-3 rounded bg-gray-50">
          <p class="w-3/4 text-sm text-gray-700">
            {{ selectedTarget }}
          </p>
          <button @click="$emit('back', 0)" class="focus:outline-none">
            <WidgetIcon icon="edit" @click="$emit('back', 2)" />
          </button>
        </div>
      </div>

      <div
        v-if="isFreq || (isCap && cap.enabled)"
        class="relative w-full p-4 rounded"
      >
        <p class="mb-1 font-bold text-gray-900">
          {{ $t("Frequency Cap") }}
        </p>
        <div class="flex justify-between p-3 rounded bg-gray-50">
          <div class="pl-4">
            <div v-if="isFreq || isCap">
              <li v-if="isFreq" class="text-sm text-gray-700 max-w-full">
                {{
                  $t(
                    "Exclude contacts contacted more than 4 times in the past 14 days via the selected channel",
                    {
                      times: cap.maxTimes,
                      unit_count: cap.timeWindow,
                      unit: $t(cap.unit),
                    }
                  )
                }}
              </li>
              <li v-if="isCap" class="text-sm text-gray-700 max-w-[817px]">
                {{
                  $t(
                    "Apply Frequency Cap for all campaigns regardless of channel"
                  )
                }}
              </li>
            </div>
            <div v-else>
              <span class="text-sm text-gray-700">-</span>
            </div>
          </div>
          <button @click="$emit('back', 2)" class="focus:outline-none">
            <WidgetIcon icon="edit" />
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-row justify-between mt-4 text-right">
      <Button variant="cancel" @click="$emit('decrement')">
        {{ $t("Back") }}
      </Button>
      <Button :disabled="title == $t('Campaign') || duplicate" @click="confirm">
        {{ $t("Create Export Summary") }}
      </Button>
    </div>
  </div>
</template>
<script lang="ts">
import api from "~/api/index";
import { defineComponent } from "vue";
export default defineComponent({
  props: {
    selectedData: {
      type: Object,
    },
    selectedTarget: {
      type: String,
    },
    isFreq: {
      type: Boolean,
    },
    isCap: {
      type: Boolean,
    },
    duplicate: {
      type: Boolean,
    },
    filterName: {
      type: String,
      default: "",
    },
    filterId: {
      type: String,
      default: "",
    },
    filters: {
      type: Array,
      default: [],
    },
    title: {
      type: String,
    },
    cap: { type: Object, default: {} },
    contacts: { type: Array, default: [] },
  },
  mixins: [api],
  methods: {
    async checkDuplicate() {
      const res = await this.sendRequest({
        method: "POST",
        url: this.route.email.check,
        body: {
          campaign_name: this.title,
          channel: this.selectedTarget == "Email" ? "email" : "whatsapp",
        },
      });

      if (res.status) {
        return true;
      } else {
        return false;
      }
    },
    async confirm() {
      try {
        this.set();

        if (this.title == this.$t("Campaign")) {
          return;
        }

        const existCampaign = this.$route.query.campaignId;

        if (!existCampaign) {
          const resultCheck = await this.checkDuplicate();

          if (!resultCheck) {
            this.$emit("setDuplicate", true);
            return;
          }
        }

        const isUpdate = Boolean(
          this.$route.query.exportId &&
            this.$route.query.exportId !== "undefined"
        );

        const requestBody: any = {
          name: this.title,
          export_to: this.selectedTarget.toLowerCase(),
          contact_type: this.selectedData.key,
          applied_filters: this.filters,
          saved_filter_id: this.$route.query.id || this.filterId || null,
          newsletter_channel: this.selectedTarget.toLowerCase(),
          frequency_cap: this.cap,
          is_frequence: this.isFreq,
          is_apply_freq: this.isCap,
          amount_contacts: this.contacts.length,
          saved_filter_name: this.filterName,
          campaign_id: null,
        };

        let emailRes = {
          status: false,
          data: null,
        } as any;

        const resQuest = await this.sendRequest({
          method: isUpdate ? "PUT" : "POST",
          url: isUpdate
            ? this.selectedData.type == "b2c"
              ? this.route.b2chistory.get
              : this.route.history.get
            : this.selectedData.type == "b2c"
              ? this.route.b2chistory.save 
              : this.route.history.save,
          body: requestBody,
          ...(isUpdate && { params: { id: this.$route.query.exportId } }),
        });

        this.unset();

        if (isUpdate) {
          requestBody.id = this.$route.query.exportId;

          if (this.selectedTarget == "Whatsapp") {
            emailRes = await this.sendRequest({
                method: "PATCH",
                url: this.route.wa.campaign.patch,
                body: {
                  campaignId: requestBody.id,
                  campaignName: this.title,
                  contactTypeId: this.selectedData.contact_type_id,
                  filters: {
                    label: this.selectedData.label,
                    contact_type_id: this.selectedData.contact_type_id,
                    newsletter_channel: this.selectedTarget,
                  is_frequence: this.isFreq,
                  is_apply_freq: this.isCap,
                    cap: this.cap,
                    applied_filters: this.filters,
                  },
                  contact_ids: this.contacts.map((item: any) => item.id),
                },
                params: {
                  id: existCampaign,
                },
              });
          } else 
          if (this.selectedTarget == "Email") {
            emailRes = await this.sendRequest({
              method: "PUT",
              url: this.route.email.newsletter.update,
              body: {
                campaignId: requestBody.id,
                campaign_name: this.title,
                contact_type_id: this.selectedData.contact_type_id,
                recipient_type: this.selectedData.type,
                filters: {
                  label: this.selectedData.label,
                  contact_type_id: this.selectedData.contact_type_id,
                  newsletter_channel: this.selectedTarget,
                  is_frequence: this.isFreq,
                  is_apply_freq: this.isCap,
                  cap: this.cap,
                  applied_filters: this.filters,
                },
                contact_data: this.contacts
                  .filter((item: any) => item.email)
                  .map((item: any) => ({
                    id: item.id,
                    email: item.email,
                    attributes: {
                      contact_name: item.contact_name,
                    },
                  })),
              },
              params: {
                id: existCampaign,
              },
            });
          }

        } else {
          if (this.selectedTarget == "Whatsapp") {
            emailRes = await this.sendRequest({
                method: "POST",
                url: this.route.wa.campaign.create,
                body: {
                  campaignId: requestBody.id,
                  campaignName: this.title,
                  contactTypeId: this.selectedData.contact_type_id,
                  filters: {
                    label: this.selectedData.label,
                    contact_type_id: this.selectedData.contact_type_id,
                    newsletter_channel: this.selectedTarget,
                  is_frequence: this.isFreq,
                  is_apply_freq: this.isCap,
                    cap: this.cap,
                    applied_filters: this.filters,
                  },
                  contact_ids: this.contacts.map((item: any) => item.id),
                },
              });
          } else 
          if (this.selectedTarget == "Email") {
            emailRes = await this.sendRequest({
              method: "POST",
              url: this.route.email.newsletter.create,
              body: {
                campaignId: requestBody.id,
                campaign_name: this.title,
                contact_type_id: this.selectedData.contact_type_id,
                recipient_type: this.selectedData.type,
                filters: {
                  label: this.selectedData.label,
                  contact_type_id: this.selectedData.contact_type_id,
                  newsletter_channel: this.selectedTarget,
                  is_frequence: this.isFreq,
                  is_apply_freq: this.isCap,
                  cap: this.cap,
                  applied_filters: this.filters,
                },
                contact_data: this.contacts
                  .filter((item: any) => item.email)
                  .map((item: any) => ({
                    id: item.id,
                    email: item.email,
                    attributes: {
                      contact_name: item.contact_name,
                    },
                  })),
              },
            });
          }
        }

        if (this.selectedTarget == "Email") {
          const result = await this.$helper.showAlert(
            "warning",
            "warning",
            this.$t("You are leaving the Data Hub"),
            `<span class="text-gray-400">${this.$t(
              "You are about to be redirected to Brevo to design and send your email campaigns. Please note that this action will open a new tab and take you outside of the Data Hub platform."
            )}</span>`,
            [
              {
                text: this.$t("Cancel"),
                action: "close",
                class: "w-full",
                variant: "cancel",
              },
              {
                text: this.$t("Continue to Brevo"),
                action: "continue",
                class: "w-full",
                variant: "default",
              },
            ]
          );

          if (result == "continue") {
            this.set();
            const getCampaign = await this.sendRequest({
              method: "GET",
              url: this.route.email.newsletter.get,
              params: {
                id: emailRes.data.id,
              },
            });

            // setTimeout(() => {}, 10000);

            if (getCampaign.status) {
              const res = await this.sendRequest({
                method: "POST",
                url: this.route.email.newsletter.send,
                body: {
                  ...getCampaign.data,
                  campaign_id: emailRes.data.id,
                  contacts: this.contacts
                    .filter((item: any) => item.email)
                    .map((item: any) => ({
                      id: item.id,
                      email: item.email,
                      attributes: {
                        contact_name: item.contact_name,
                      },
                    })),
                  campaign_subject: this.title,
                },
              });

              if (res.status) window.open(res.data.url, "_blank");
            }

            this.unset();
          }

          this.$router.push(this.$localePath("/dashboard/emailnewsletters"));
        } else {
          const existedCampaign = this.$route.query.campaignId;

          if (!existedCampaign) {
            this.$router.push(
              this.$localePath(
                "/dashboard/whatsapp-newsletters-new-campaign?id=" +
                  emailRes.data.id
              )
            );
          }
          else{
            this.$router.push(
              this.$localePath(
                "/dashboard/whatsapp-newsletters-new-campaign?id=" +
                  existCampaign
              )
            );
          }
          
        }

        
      } catch (err) {
        if (this.getDev()) console.log(err);
      } finally {
        this.unset();
      }
    },
  },
  computed: {
    campaignId() {
      return this.$route.query.campaignId;
    },
  },
});
</script>
