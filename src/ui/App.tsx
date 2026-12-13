import { useEffect } from 'react'
import { useRoute } from './router'
import { TabBar } from './TabBar'
import { LibraryScreen } from './screens/Library'
import { RecipeScreen } from './screens/Recipe'
import { SettingsScreen } from './screens/Settings'
import { ShoppingScreen } from './screens/Shopping'
import { WeekScreen } from './screens/Week'

export function App() {
  const route = useRoute()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.name, route.params.id])

  return (
    <div className="app">
      {route.name === 'uke' && <WeekScreen />}
      {route.name === 'bibliotek' && <LibraryScreen />}
      {route.name === 'oppskrift' && <RecipeScreen />}
      {route.name === 'handleliste' && <ShoppingScreen />}
      {route.name === 'innstillinger' && <SettingsScreen />}
      <TabBar current={route.name} />
    </div>
  )
}
