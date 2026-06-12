import { enUS } from "./en-US/en-US";
import { esES } from "./es-ES/es-ES.v2";

export default class LocaleService{
    constructor(language){
        if(!language){
            language=DEFAULT_LANGUAGE;
        }
        if(language==='es-ES'){
            this.currentLanguage = esES;
        }else if(language==='en-US'){
            this.currentLanguage = enUS;
        }else{
            this.currentLanguage = esES;
        }
    }

    getMessage(key){
      
        var currentMessage=this.currentLanguage.keys[key];
        if(!currentMessage){
            currentMessage='{'+this.currentLanguage.lang+'|'+key+'}';
        }
        return currentMessage;
    }
}
const DEFAULT_LANGUAGE='es-ES';