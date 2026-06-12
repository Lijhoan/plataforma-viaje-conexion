import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";

export default class SnackbarDisplayerView {

    constructor(config) {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm = config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('ErrorDisplayerView paymentForm is required in config parameter');
        }
        this.containerEl = DOMHelper.querySingleElement(
            this.paymentForm.formElement,
            this.config.selectors.snackbarDisplayerContainer
        );
    }
    clear(){
        DOMHelper.clearElement(this.containerEl);
        DOMHelper.removeClass(this.containerEl,'visible');
    }
    setMessage(hasErrors, message){
        if (hasErrors && message) {
            this.hasErrors = hasErrors;    
            this.message = message;
        }
        this.clear();
        var me = this;
        if(this.hasErrors){
            DOMHelper.addClass(this.containerEl,'visible');
            DOMHelper.appendNode(this.containerEl, this.message);
            setTimeout(function() {
                DOMHelper.clearElement(me.containerEl);
                DOMHelper.removeClass(me.containerEl,'visible');
            }, 5000);
        }
    }
}
const DEFAULT_CONFIG={
    selectors:{
        snackbarDisplayerContainer: '[epago-identifier=snackbar-displayer]'
    }
}