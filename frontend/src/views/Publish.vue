<template>
  <div class="page-container">
    <h2 class="page-title">📝 发布取件订单</h2>
    <div class="card-wrap">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="110px" label-position="right">
        <el-form-item label="快递站" prop="express_station_id">
          <el-select v-model="form.express_station_id" placeholder="请选择快递站" style="width: 100%;" @change="onStationChange">
            <el-option v-for="s in stations" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="快递单号" prop="express_code">
          <el-input v-model="form.express_code" placeholder="请输入快递单号（选填）" />
        </el-form-item>

        <el-form-item label="取件码" prop="pickup_code">
          <el-input v-model="form.pickup_code" placeholder="请输入取件码" />
        </el-form-item>

        <el-form-item label="物品类型" prop="size_type">
          <el-radio-group v-model="form.size_type" @change="calcPrice">
            <el-radio v-for="(item, key) in SIZE_MAP" :key="key" :value="key">
              {{ item.label }}（¥{{ item.price }}）
              <span style="color: #909399; font-size: 12px; margin-left: 6px;">{{ item.desc }}</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-divider content-position="left">配送地址</el-divider>

        <el-form-item label="建筑类型" prop="buildingType">
          <el-radio-group v-model="form.buildingType" @change="onBuildingTypeChange">
            <el-radio value="dorm">宿舍楼</el-radio>
            <el-radio value="library">图书馆</el-radio>
            <el-radio value="apartment">青年公寓</el-radio>
            <el-radio value="classroom">理工楼</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="form.buildingType === 'dorm'" label="宿舍区" prop="dormArea">
          <el-select v-model="form.dormArea" placeholder="请选择宿舍区" style="width: 100%;" @change="onAreaChange">
            <el-option v-for="(area, key) in dormAreas" :key="key" :label="key" :value="key" />
          </el-select>
        </el-form-item>

        <el-form-item label="具体楼栋" prop="building_id">
          <el-select v-model="form.building_id" placeholder="请选择楼栋" style="width: 100%;" @change="onBuildingChange">
            <el-option v-for="b in currentBuildings" :key="b.id" :label="b.name" :value="b.id" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="form.buildingType !== 'library'" label="楼层" prop="floor">
          <el-input-number v-model="form.floor" :min="1" :max="currentFloor" @change="calcPrice" />
          <span v-if="form.size_type === 'extra_large'" style="color:#e6a23c; margin-left:10px; font-size:12px;">
            超大件送达4楼及以上加收 ¥2
          </span>
        </el-form-item>

        <el-form-item v-if="form.buildingType !== 'library'" label="房间号/教室" prop="roomNo">
          <el-input v-model="form.roomNo" placeholder="例如：301" @input="onAddressChange" />
        </el-form-item>

        <el-form-item v-if="form.buildingType === 'library'" label="图书馆备注" prop="libraryNote">
          <el-input v-model="form.libraryNote" placeholder="例如：图书馆门口 / 具体位置" @input="onAddressChange" />
        </el-form-item>

        <el-form-item label="配送至">
          <div class="address-display">{{ computedAddress }}</div>
        </el-form-item>

        <el-form-item label="价格">
          <div class="price-display">¥ {{ price.toFixed(2) }}</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" @click="submit">提交订单（模拟支付）</el-button>
        </el-form-item>
      </el-form>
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
const price = ref(0);

const form = reactive({
  express_station_id: '',
  express_code: '',
  pickup_code: '',
  size_type: 'medium',
  buildingType: 'dorm',
  dormArea: 'A区',
  building_id: '',
  floor: 1,
  roomNo: '',
  libraryNote: '图书馆门口'
});

const rules = {
  express_station_id: [{ required: true, message: '请选择快递站', trigger: 'change' }],
  pickup_code: [{ required: true, message: '请输入取件码', trigger: 'blur' }],
  size_type: [{ required: true, message: '请选择物品类型', trigger: 'change' }],
  building_id: [{ required: true, message: '请选择楼栋', trigger: 'change' }]
};

const dormAreas = computed(() => {
  if (!buildings.value?.dorm) return {};
  return buildings.value.dorm;
});

const currentBuildings = computed(() => {
  if (form.buildingType === 'dorm') {
    return dormAreas.value[form.dormArea] || [];
  }
  return buildings.value[form.buildingType] || [];
});

const currentFloor = computed(() => {
  const b = currentBuildings.value.find(x => x.id === form.building_id);
  return b?.floors || 6;
});

const selectedBuilding = computed(() => currentBuildings.value.find(x => x.id === form.building_id));

const computedAddress = computed(() => {
  const b = selectedBuilding.value;
  if (!b) return '请先选择楼栋';
  if (form.buildingType === 'library') {
    return form.libraryNote || '图书馆门口';
  }
  const room = form.roomNo ? `-${form.roomNo}` : '';
  return `${b.name}${form.floor ? `-${form.floor}楼` : ''}${room}`;
});

const onStationChange = () => {
  const s = stations.value.find(x => x.id === form.express_station_id);
  if (s) form.from_address = s.location || s.name;
};
const onBuildingTypeChange = () => { form.building_id = ''; form.floor = 1; form.roomNo = ''; calcPrice(); };
const onAreaChange = () => { form.building_id = ''; };
const onBuildingChange = () => {
  form.floor = 1;
  calcPrice();
};
const onAddressChange = () => {};

const calcPrice = async () => {
  try {
    const res = await apiCalcPrice({ size_type: form.size_type, floor: form.floor });
    price.value = Number(res.data.price) || 0;
  } catch {}
};

const submit = async () => {
  try { await formRef.value.validate(); } catch { return; }
  if (!computedAddress.value || computedAddress.value === '请先选择楼栋') {
    ElMessage.error('请完善配送地址');
    return;
  }
  loading.value = true;
  try {
    const res = await createOrder({
      express_station_id: form.express_station_id,
      express_code: form.express_code,
      pickup_code: form.pickup_code,
      size_type: form.size_type,
      floor: form.floor,
      from_address: stations.value.find(s => s.id === form.express_station_id)?.location || '',
      to_address: computedAddress.value
    });
    ElMessage.success(`订单创建成功！支付 ¥${Number(res.data.price).toFixed(2)}`);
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
.address-display {
  background: #ecf5ff;
  color: #409eff;
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
}
.price-display {
  color: #f56c6c;
  font-size: 24px;
  font-weight: 600;
}
</style>
