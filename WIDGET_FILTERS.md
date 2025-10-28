# Widget Table Filter System Documentation

Complete guide to using advanced filter types with the Widget/Table and Widget/TableFilter architecture.

## Quick Start

The Widget filter system uses a parent-child pattern where:
- **Widget/Table.vue** - Main table component
- **Widget/TableFilter.vue** - Individual filter renderer
- **Widget/Filter/** - Specialized filter components

### Basic Usage

```vue
<template>
  <WidgetTable
    :header="tableHeader"
    :body="tableBody"
    :filter="filterConfig"
    :isFilter="true"
    @filter="handleFilterChange"
    @fetch="handleFetchData"
  />
</template>

<script>
export default {
  data() {
    return {
      filterConfig: [
        {
          text: 'Price',
          type: 'amount',
          key: 'price',
          items: { min: null, max: null }
        },
        {
          text: 'Submission Day',
          type: 'day',
          key: 'submit_day',
          items: []
        },
        {
          text: 'Likes',
          type: 'like',
          key: 'likes',
          items: { status: 'any', minLikes: 0 }
        }
      ]
    };
  }
};
</script>
```

## New Filter Types

### 1. Amount Filter 💰

Filter by numeric values with min/max range support.

**Type:** `'amount'`

**Data Structure:**
```javascript
{
  text: 'Price',
  type: 'amount',
  key: 'price',
  items: {
    min: 100,      // Minimum value
    max: 500       // Maximum value
  }
}
```

**Display Format:**
- Empty: "All Values"
- With values: "Min: 100€ - Max: 500€"

**Features:**
- Min/Max range input
- Real-time validation
- Currency symbol support
- Flexible operators

---

### 2. Day Filter 📅

Filter by day of the week (Monday-Sunday).

**Type:** `'day'`

**Data Structure:**
```javascript
{
  text: 'Submitted On',
  type: 'day',
  key: 'submit_day',
  items: ['Monday', 'Wednesday', 'Friday']  // Array of selected days
}
```

**Display Format:**
- Empty: "Select Days"
- With values: Shows selected days as chips

**Features:**
- Multi-select checkboxes
- All 7 days available
- Translatable day names
- Quick toggling

---

### 3. Like Filter ❤️

Filter by like/favorite status with optional minimum count.

**Type:** `'like'` or `'likes'`

**Data Structure:**
```javascript
{
  text: 'Likes',
  type: 'like',
  key: 'likes',
  items: {
    status: 'liked',    // 'any', 'liked', or 'notLiked'
    minLikes: 10        // Optional minimum count
  }
}
```

**Display Format:**
- Status "any": "All Values"
- Status "liked": "Min: 10 likes"
- Status "notLiked": Shows appropriate text

**Features:**
- Three status options (Any, Liked, Not Liked)
- Conditional minimum count
- Real-time status change
- Flexible configuration

---

### 4. Submission Filter 📨

Filter submissions by status with optional date range.

**Type:** `'submission'` or `'submissions'`

**Data Structure:**
```javascript
{
  text: 'Submission Status',
  type: 'submission',
  key: 'submission_status',
  items: {
    statuses: ['Approved', 'Pending'],  // Array of selected statuses
    fromDate: '2024-01-01',             // Optional: start date
    toDate: '2024-12-31'                // Optional: end date
  }
}
```

**Available Statuses:**
- Pending
- Approved
- Rejected
- In Review

**Display Format:**
- Empty: "All Values"
- With statuses: "Approved, Pending"
- With dates: Shows date range if present

**Features:**
- Multi-select status checkboxes
- Optional date range filtering
- Status combination support
- Date validation

---

### 5. Comment Filter 💬

Filter by comment count with optional text search and approval status.

**Type:** `'comment'` or `'comments'`

**Data Structure:**
```javascript
{
  text: 'Comments',
  type: 'comment',
  key: 'comments',
  items: {
    countOperator: 'gte',       // 'equals', 'gt', 'lt', 'gte', 'lte', 'between'
    count: 5,                   // Number or [min, max] for 'between'
    text: 'feedback',           // Optional: search text in comments
    status: 'approved'          // Optional: 'all', 'approved', 'pending'
  }
}
```

**Available Operators:**
- `equals` - Exactly N comments
- `gt` - Greater than N
- `lt` - Less than N
- `gte` - N or more comments
- `lte` - N or fewer comments
- `between` - Between N and M comments

**Display Format:**
- Empty: "All Values"
- "Min: 5 Comments"
- "Min: 5 - Max: 50 Comments" (for between)

**Features:**
- 6 different operators
- Optional comment text search
- Approval status filtering
- Range support for 'between'

---

## Integration with Widget/Table

### Complete Example

```vue
<template>
  <div>
    <WidgetTable
      :header="columns"
      :body="tableData"
      :filter="filters"
      :isFilter="true"
      title="Products"
      @filter="onFilterApply"
      @fetch="onFetchData"
    />
  </div>
</template>

<script>
import WidgetTable from '@/components/Widget/Table.vue';

export default {
  components: { WidgetTable },
  data() {
    return {
      columns: [
        { name: 'ID', model: 'id' },
        { name: 'Product', model: 'name' },
        { name: 'Price', model: 'price' },
        { name: 'Submitted', model: 'submit_day' },
        { name: 'Likes', model: 'likes' },
        { name: 'Status', model: 'status' },
        { name: 'Comments', model: 'comments' }
      ],

      filters: [
        {
          text: 'Price Range',
          type: 'amount',
          key: 'price',
          items: {}
        },
        {
          text: 'Submission Day',
          type: 'day',
          key: 'submit_day',
          items: []
        },
        {
          text: 'Popular Items',
          type: 'like',
          key: 'likes',
          items: {}
        },
        {
          text: 'Submission Status',
          type: 'submission',
          key: 'status',
          items: {}
        },
        {
          text: 'Commented',
          type: 'comment',
          key: 'comments',
          items: {}
        }
      ],

      tableData: []
    };
  },

  methods: {
    onFilterApply(filterData) {
      console.log('Filters applied:', filterData);
      // filterData contains active filters with their values
      this.fetchData(filterData);
    },

    async onFetchData(action) {
      // Action can be search query, filter object, etc.
      console.log('Fetch triggered:', action);
      this.fetchData();
    },

    async fetchData(filters) {
      // Build query from filters
      const queryParams = this.buildQueryParams(filters);

      try {
        const response = await fetch(`/api/products?${queryParams}`);
        this.tableData = await response.json();
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    },

    buildQueryParams(filters) {
      const params = new URLSearchParams();

      filters?.forEach(filter => {
        if (!filter.items) return;

        switch (filter.type) {
          case 'amount':
            if (filter.items.min) params.append(`${filter.key}_min`, filter.items.min);
            if (filter.items.max) params.append(`${filter.key}_max`, filter.items.max);
            break;

          case 'day':
            if (Array.isArray(filter.items) && filter.items.length) {
              params.append(`${filter.key}`, filter.items.join(','));
            }
            break;

          case 'like':
          case 'likes':
            if (filter.items.status !== 'any') {
              params.append(`${filter.key}_status`, filter.items.status);
              if (filter.items.minLikes) {
                params.append(`${filter.key}_min`, filter.items.minLikes);
              }
            }
            break;

          case 'submission':
          case 'submissions':
            if (filter.items.statuses?.length) {
              params.append(`${filter.key}_status`, filter.items.statuses.join(','));
            }
            if (filter.items.fromDate) {
              params.append(`${filter.key}_from`, filter.items.fromDate);
            }
            if (filter.items.toDate) {
              params.append(`${filter.key}_to`, filter.items.toDate);
            }
            break;

          case 'comment':
          case 'comments':
            if (filter.items.countOperator === 'between') {
              params.append(`${filter.key}_min`, filter.items.count[0]);
              params.append(`${filter.key}_max`, filter.items.count[1]);
            } else {
              params.append(`${filter.key}_op`, filter.items.countOperator);
              params.append(`${filter.key}_count`, filter.items.count);
            }
            if (filter.items.text) {
              params.append(`${filter.key}_text`, filter.items.text);
            }
            if (filter.items.status !== 'all') {
              params.append(`${filter.key}_status`, filter.items.status);
            }
            break;
        }
      });

      return params.toString();
    }
  }
};
</script>
```

---

## Filter Lifecycle

### 1. Rendering
- TableFilter component receives filter config
- Based on `type`, appropriate component is rendered
- Component displays current values or placeholder text

### 2. User Interaction
- User opens filter dropdown
- Specialized filter component loads
- User modifies values
- Clicks "Apply" button

### 3. Value Update
- Filter component emits `@apply` event with new value
- TableFilter updates `items` property
- Parent receives filter change notification

### 4. Data Fetch
- Parent listens to `@fetch` event
- Builds API query from all active filters
- Fetches new data with filters applied
- Updates table rows

---

## Filter Configuration Props

### Filter Object Structure

```typescript
interface FilterConfig {
  text: string;           // Display label
  type: string;          // Filter type: 'amount', 'day', 'like', 'submission', 'comment'
  key: string;           // API parameter name
  items: any;            // Filter value (structure varies by type)
  isSearch?: boolean;    // For 'list' type filters
  list?: any[];          // For 'list' type filters
  include?: boolean;     // Enable/disable filter
  toggle?: string;       // 'switch' or 'text' (how filter is toggled)
  display?: string;      // 'label', 'line', 'custom'
  list_child?: any[];    // For nested filters
}
```

---

## Component Communication

### Events

**TableFilter emits:**
- `@submitData` - Filter value changed
- `@fetch` - Trigger data reload
- `@removeFilter` - Remove this filter
- `@toggleOpen` - Open/close filter dropdown
- `@update:operator` - Operator changed (for number filters)

**Filter components emit:**
- `@apply` - Apply filter values
- `@fetch` - Optional: trigger immediate fetch

---

## Styling & Customization

All filter components use Tailwind CSS classes that match the Widget theme:
- Primary color: `#AD5160` (pink/mauve)
- Hover: `hover:bg-pink-200`
- Focus: `focus:ring-primary`

### Custom Styling

Override via Tailwind configuration:
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#AD5160'
      }
    }
  }
}
```

---

## API Query Building

Recommended pattern for converting filters to API queries:

```typescript
function buildApiQuery(filters: FilterConfig[]): Record<string, any> {
  const query: Record<string, any> = {};

  filters?.forEach(filter => {
    if (!filter.include && filter.include !== undefined) return; // Skip disabled
    if (!filter.items) return;

    const key = filter.key;

    switch (filter.type) {
      case 'amount':
        if (filter.items.min) query[`${key}_min`] = filter.items.min;
        if (filter.items.max) query[`${key}_max`] = filter.items.max;
        break;

      case 'day':
        if (Array.isArray(filter.items)) {
          query[key] = filter.items.join(',');
        }
        break;

      case 'like':
      case 'likes':
        if (filter.items.status && filter.items.status !== 'any') {
          query[`${key}_status`] = filter.items.status;
          if (filter.items.minLikes) {
            query[`${key}_min`] = filter.items.minLikes;
          }
        }
        break;

      case 'submission':
      case 'submissions':
        if (filter.items.statuses?.length) {
          query[`${key}_status`] = filter.items.statuses.join(',');
        }
        if (filter.items.fromDate) query[`${key}_from`] = filter.items.fromDate;
        if (filter.items.toDate) query[`${key}_to`] = filter.items.toDate;
        break;

      case 'comment':
      case 'comments':
        if (filter.items.countOperator === 'between') {
          query[`${key}_min`] = filter.items.count?.[0];
          query[`${key}_max`] = filter.items.count?.[1];
        } else {
          query[`${key}_op`] = filter.items.countOperator;
          query[`${key}_count`] = filter.items.count;
        }
        if (filter.items.text) query[`${key}_text`] = filter.items.text;
        if (filter.items.status && filter.items.status !== 'all') {
          query[`${key}_status`] = filter.items.status;
        }
        break;
    }
  });

  return query;
}
```

---

## Best Practices

1. **Always use filter keys** - Match your API parameter names
2. **Handle empty filters** - Check for empty items before API calls
3. **Validate ranges** - For 'between' operators, ensure min < max
4. **Translate labels** - Use `$t()` for all user-facing text
5. **Clear filters** - Provide users a way to reset all filters
6. **Show active count** - Display how many filters are applied
7. **Disable when loading** - Prevent filter changes during API calls

---

## Troubleshooting

### Filter doesn't show selected value
- Check `items` property structure matches filter type
- Ensure `key` property is set correctly
- Verify component received updated props

### API query parameters incorrect
- Use `buildApiQuery()` helper function
- Check filter type and items structure match
- Log query before sending to API

### Filter dropdown won't close
- Ensure `@apply` event is handled
- Verify `@toggleOpen` is emitted properly
- Check for JavaScript errors in console

### Values not persisting
- Implement proper state management
- Store filter config in parent data
- Update config when filter values change via `@submitData`

---

## Version & Support

- Widget Table Filter System v1.0
- Compatible with Vue 3+
- Tailwind CSS 3+ required
- Documentation: This file

For issues and questions:
https://github.com/anthropics/jalz-table/issues
