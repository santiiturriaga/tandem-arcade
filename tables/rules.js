// Complete rules for simulation and offline tests. Interactive play only
// loads the dictionary for Word Hunt.
import * as words from './rulesWords.js'
import {installWords} from './base.js'
installWords(words)
export {createTable,act,targets,computer} from './base.js'
export {wordHint} from './rulesWords.js'
