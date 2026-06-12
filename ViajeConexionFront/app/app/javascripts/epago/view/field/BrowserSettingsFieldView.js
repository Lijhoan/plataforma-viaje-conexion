import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";

export default class BrowserSettingsFieldView{
    constructor(config){
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
        }else{
            throw Error('BrowserSettingsFieldView constructor requires a paymentForm in config parameter');
        }
        
        this.initInput();
        this.initContainer();
        
    }

    initInput(){
        var me=this,
            element = DOMHelper.querySingleElement(this.paymentForm.getEl(), this.config.selectors.input);
        if(element){
            this.input=element;
            this.input.value = JSON.stringify(this.resolveBrowserSettingsValues());
        }else{
            throw Error('BrowserSettingsFieldView input is not present');
        }
        
    }

    resolveBrowserSettingsValues() {
        var browserSettings = {
            deviceType: 'BROWSER',
            javaEnabled: navigator.javaEnabled(),
            language: navigator.language,
            colorDepth: screen.colorDepth,
            screenHeight: screen.height,
            screenWidth: screen.width,
            timeZoneOffset: new Date().getTimezoneOffset()
        };
    
        return browserSettings;
    }

    initContainer(){
        var element = DOMHelper.querySingleElement(this.paymentForm.getEl(), this.config.selectors.container);
        if(element){
            this.container=element;
        }else{
            throw Error('BrowserSettingsFieldView container is not present');
        }
    }

    getRawValue(){
        var me=this,
            input=me.input,
            rawValue=input.value;
        return rawValue;
    }
}
const DEFAULT_CONFIG={
    selectors:{
        input: '[epago-identifier=browser-settings]',
        container: '[epago-container=field-browser-settings]'
    }
}