import {
  MdRestaurant, MdDirectionsCar, MdShoppingBag, MdMovie,
  MdElectricBolt, MdLocalHospital, MdSchool, MdFlight,
  MdHome, MdSpa, MdWork, MdComputer, MdTrendingUp,
  MdCardGiftcard, MdAccountBalanceWallet, MdCategory,
} from 'react-icons/md'

// Map category _id to a react-icon component
const ICON_MAP = {
  food:         MdRestaurant,
  transport:    MdDirectionsCar,
  shopping:     MdShoppingBag,
  entertainment:MdMovie,
  bills:        MdElectricBolt,
  health:       MdLocalHospital,
  education:    MdSchool,
  travel:       MdFlight,
  housing:      MdHome,
  personal:     MdSpa,
  other:        MdCategory,
  salary:       MdWork,
  freelance:    MdComputer,
  investment:   MdTrendingUp,
  gift:         MdCardGiftcard,
  other_income: MdAccountBalanceWallet,
}

export function getCategoryIcon(catId) {
  return ICON_MAP[catId] || MdCategory
}

export default function CategoryIcon({ catId, size = 18, color, style }) {
  const Icon = getCategoryIcon(catId)
  return <Icon size={size} color={color} style={style} />
}
