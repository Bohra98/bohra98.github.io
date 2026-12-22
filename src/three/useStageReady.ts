import { useEffect, useState } from 'react'
import { onStageReady, stage } from './store'

/** True once the WebGL stage has drawn; DOM drawings use it to step aside. */
export function useStageReady() {
  const [ready, setReady] = useState(stage.ready)
  useEffect(() => onStageReady(setReady), [])
  return ready
}
