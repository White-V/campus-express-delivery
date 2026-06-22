<template>
  <div class="page-container">
    <h2 class="page-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      发布取件订单
    </h2>

    <div class="publish-layout">
      <!-- 左侧表单 -->
      <div class="form-col">
        <div class="card-wrap form-card">
          <el-form :model="form" :rules="rules" ref="formRef" label-position="top">

            <!-- 快递站 -->
            <div class="form-section">
              <div class="section-label">取件信息</div>
              <el-form-item label="快递站" prop="express_station_id">
                <el-select v-model="form.express_station_id" placeholder="请选择快递站" @change="onStationChange" style="width:100%">
                  <el-option v-for="s in stations" :key="s.id" :label="s.name" :value="s.id">
                    <div class="station-option">
                      <span>📍</span> {{ s.name }}
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="取件码" prop="pickup_code">
                <el-input v-model="form.pickup_code" placeholder="请输入取件码" size="large" />
              </el-form-item>

              <el-form-item label="快递单号（选填）">
                <el-input v-model="form.express_code" placeholder="请输入快递单号（选填）" />
              </el-form-item>
            </div>

            <!-- 物品类型 -->
            <div class="form-section">
              <div class="section-label">物品规格</div>
              <div class="size-cards">
                <div
                  v-for="(item, key) in SIZE_MAP"
                  :key="key"
                  class="size-card"
                  :class="{ active: form.size_type === key }"
                  @click="form.size_type = key; calcPrice()"
                >
                  <div class="size-header">
                    <span class="size-name">{{ item.label }}</span>
                    <span class="size-price">¥{{ item.price }}</span>
                  </div>
                  <div class="size-desc">{{ item.desc }}</div>
                </div>
              </div>
            </div>

            <!-- 配送地址 -->
            <div class="form-section">
              <div class="section-label">配送地址</div>

              <el-form-item label="建筑类型">
                <div class="type-chips">
                  <div v-for="t in typeOptions" :key="t.value" class="type-chip" :class="{ active: form.buildingType === t.value }" @click="form.buildingType = t.value; onBuildingTypeChange()">
                    <span>{{ t.icon }}</span> {{ t.label }}
                  </div>
                </div>
              </el-form-item>

              <el-form-item v-if="form.buildingType === 'dorm'" label="宿舍区">
                <el-select v-model="form.dormArea" placeholder="请选择宿舍区" @change="onAreaChange" style="width:100%">
                  <el-option v-for="(area, key) in dormAreas" :key="key" :label="key" :value="key" />
                </el-select>
              </el-form-item>

              <el-form-item label="具体楼栋">
                <el-select v-model="form.building_id" placeholder="请选择楼栋" @change="onBuildingChange" style="width:100%">
                  <el-option v-for="b in currentBuildings" :key="b.id" :label="b.name" :value="b.id" />
                </el-select>
              </el-form-item>

              <div class="address-row" v-if="form.buildingType !== 'library'">
                <el-form-item label="楼层" style="flex:1">
                  <el-input-number v-model="form.floor" :min="1" :max="currentFloor" @change="calcPrice" style="width:100%" />
                </el-form-item>
                <el-form-item label="房间号" style="flex:1; margin-left:12px">
                  <el-input v-model="form.roomNo" placeholder="如：301" @input="onAddressChange" />
                </el-form-item>
              </div>

              <el-form-item v-if="form.buildingType === 'library'" label="位置备注">
                <el-input v-model="form.libraryNote" placeholder="图书馆门口" />
              </el-form-item>
            </div>

            <!-- 地址预览 & 价格 -->
            <div class="address-preview" :class="{ ready: computedAddress && computedAddress !== '请先选择楼栋' }">
              <div class="preview-label">配送至</div>
              <div class="preview-value">{{ computedAddress || '请完善地址信息' }}</div>
            </div>

            <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="submit">
              提交订单（模拟支付 ¥{{ price.toFixed(2) }}）
            </el-button>
          </el-form>
        </div>
      </div>

      <!-- 右侧价格说明 -->
      <div class="info-col">
        <div class="card-wrap price-card">
          <div class="price-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
            价格说明
          </div>
          <div class="price-list">
            <div class="price-item" v-for="(item, key) in SIZE_MAP" :key="key" :class="{ active: form.size_type === key }">
              <div class="price-item-left">
                <div class="price-dot" :style="{ background: sizeColors[key] }"></div>
                <span>{{ item.label }}</span>
              </div>
              <span class="price-num">¥{{ item.price }}</span>
            </div>
          </div>
          <div class="price-tip" v-if="form.size_type === 'extra_large' && form.floor >= 4">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
            超大件送达4楼及以上，加收 ¥2 楼层费
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getStations, getBuildings, createOrder, calcPrice as apiCalcPrice } from '../api';
import { SIZE_MAP } from '../utils/constants';

const router = useRouter();
const formRef = ref();
const loading = ref(false);
const stations = ref([]);
const buildings = ref([]);
const price = ref(3.00);

const sizeColors = { small: '#0d9488', medium: '#14b8a6', large: '#2dd4bf', extra_large: '#134e4a' };
const typeOptions = [
  { value: 'dorm', label: '宿舍楼', icon: '🏠' },
  { value: 'library', label: '图书馆', icon: '📚' },
  { value: 'apartment', label: '青年公寓', icon: '🏢' },
  { value: 'classroom', label: '理工楼', icon: '🏫' }
];

const form = reactive({
  express_station_id: '', express_code: '', pickup_code: '',
  size_type: 'medium', buildingType: 'dorm', dormArea: 'A区',
  building_id: '', floor: 1, roomNo: '', libraryNote: '图书馆门口'
});

const rules = {
  express_station_id: [{ required: true, message: '请选择快递站', trigger: 'change' }],
  pickup_code: [{ required: true, message: '请输入取件码', trigger: 'blur' }],
  building_id: [{ required: true, message: '请选择楼栋', trigger: 'change' }]
};

const dormAreas = computed(() => buildings.value?.dorm || {});
const currentBuildings = computed(() => {
  if (form.buildingType === 'dorm') return dormAreas.value[form.dormArea] || [];
  return buildings.value[form.buildingType] || [];
});
const currentFloor = computed(() => currentBuildings.value.find(x => x.id === form.building_id)?.floors || 6);
const selectedBuilding = computed(() => currentBuildings.value.find(x => x.id === form.building_id));
const computedAddress = computed(() => {
  const b = selectedBuilding.value;
  if (!b) return '';
  if (form.buildingType === 'library') return form.libraryNote || '图书馆门口';
  const room = form.roomNo ? `-${form.roomNo}` : '';
  return `${b.name}${form.floor ? `-${form.floor}楼` : ''}${room}`;
});

const onStationChange = () => {};
const onBuildingTypeChange = () => { form.building_id = ''; form.floor = 1; form.roomNo = ''; calcPrice(); };
const onAreaChange = () => { form.building_id = ''; };
const onBuildingChange = () => { form.floor = 1; calcPrice(); };
const onAddressChange = () => {};

const calcPrice = async () => {
  try { price.value = Number((await apiCalcPrice({ size_type: form.size_type, floor: form.floor })).data.price) || 0; } catch {}
};

const submit = async () => {
  try { await formRef.value.validate(); } catch { return; }
  if (!computedAddress.value) { ElMessage.error('请完善配送地址'); return; }
  loading.value = true;
  try {
    const res = await createOrder({
      express_station_id: form.express_station_id, express_code: form.express_code,
      pickup_code: form.pickup_code, size_type: form.size_type, floor: form.floor,
      from_address: stations.value.find(s => s.id === form.express_station_id)?.location || '',
      to_address: computedAddress.value
    });
    ElMessage.success({ message: `订单创建成功！支付 ¥${Number(res.data.price).toFixed(2)}`, duration: 2000 });
    router.push(`/order/${res.data.id}`);
  } catch {}
  loading.value = false;
};

onMounted(async () => {
  try {
    const [sRes, bRes] = await Promise.all([getStations(), getBuildings()]);
    stations.value = sRes.data || [];
    buildings.value = bRes.data || {};
    if (stations.value.length) form.express_station_id = stations.value[0].id;
    if (currentBuildings.value.length) form.building_id = currentBuildings.value[0].id;
    calcPrice();
  } catch {}
});
</script>

<style scoped>
.publish-layout { display: flex; gap: 20px; align-items: flex-start; }
.form-col { flex: 1; min-width: 0; }
.info-col { width: 260px; flex-shrink: 0; }

.form-section { margin-bottom: 28px; }
.section-label {
  font-size: 17px; font-weight: 700; color: var(--text-primary);
  letter-spacing: 0.02em;
  margin-bottom: 16px;
  display: flex; align-items: center; gap: 8px;
}
.label-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

.station-option { display: flex; align-items: center; gap: 6px; }

.size-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.size-card {
  padding: 14px 16px; border: 2px solid var(--border); border-radius: 12px;
  cursor: pointer; transition: all 0.2s; background: var(--bg-base);
}
.size-card:hover { border-color: var(--brand-light); background: var(--brand-bg); }
.size-card.active { border-color: var(--brand-start); background: var(--brand-bg); box-shadow: 0 0 0 3px rgba(20,184,166,0.1); }
.size-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.size-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.size-price { font-size: 16px; font-weight: 700; color: var(--brand-start); }
.size-desc { font-size: 11px; color: var(--text-muted); }

.type-chips { display: flex; gap: 10px; flex-wrap: wrap; }
.type-chip {
  padding: 8px 16px; border: 2px solid var(--border); border-radius: 20px;
  cursor: pointer; font-size: 13px; font-weight: 500; color: var(--text-secondary);
  transition: all 0.2s; background: var(--bg-base); display: flex; align-items: center; gap: 6px;
}
.type-chip:hover { border-color: var(--brand-light); color: var(--brand-start); }
.type-chip.active { border-color: var(--brand-start); background: var(--brand-bg); color: var(--brand-start); }

.address-row { display: flex; gap: 0; }

.address-preview {
  background: var(--bg-elevated); border-radius: 12px; padding: 16px 20px;
  margin-bottom: 20px; border: 2px dashed var(--border);
  transition: all 0.2s;
}
.address-preview.ready { background: var(--brand-bg); border-color: var(--brand-start); border-style: solid; }
.preview-label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
.preview-value { font-size: 16px; font-weight: 600; color: var(--brand-start); }

.submit-btn {
  width: 100%; height: 52px; font-size: 16px; font-weight: 600;
  border-radius: 12px !important;
  display: flex; align-items: center; justify-content: center; gap: 8px;
}

.price-card {}
.price-card-header {
  font-size: 14px; font-weight: 700; color: var(--text-primary);
  margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
}
.price-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
.price-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 12px; border-radius: 8px; transition: all 0.15s;
}
.price-item.active { background: var(--brand-bg); }
.price-item-left { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--text-secondary); }
.price-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.price-num { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.price-tip {
  background: var(--amber-light); color: var(--amber); padding: 10px 12px;
  border-radius: 8px; font-size: 12px; font-weight: 500;
  display: flex; align-items: center; gap: 6px;
}
</style>
