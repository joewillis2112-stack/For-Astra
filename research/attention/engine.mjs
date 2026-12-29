import {readFileSync} from 'node:fs'
const src=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
export const {World,YEAR,DAY,acts,census,replay,progress,passage,focusReplay,foodReplay,decisionReplay,soundHistory,sameBearing,exchangeTrail,hungerChoice,sightProbe,absenceReplay,absenceFile,callFutures}=new Function(src+
  ';return {World,YEAR,DAY,acts,census,replay,progress,passage,focusReplay,foodReplay,decisionReplay,soundHistory,sameBearing,exchangeTrail,hungerChoice,sightProbe,absenceReplay,absenceFile,callFutures}')()
