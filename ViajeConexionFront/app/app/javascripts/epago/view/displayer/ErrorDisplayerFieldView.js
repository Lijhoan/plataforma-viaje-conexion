import DOMHelper from "../../helpers/DOMHelper";
import ObjectHelper from "../../helpers/ObjectHelper";

export default class ErrorDisplayerFieldView {

    constructor(config) {
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm = config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('ErrorDisplayerFieldView paymentForm is required in config parameter');
        }
        this.containerEl = DOMHelper.querySingleElement(
            this.paymentForm.formElement,
            config.errorDisplayer
        );
    }
    clear(){
        DOMHelper.clearElement(this.containerEl);
        DOMHelper.removeClass(this.containerEl,'visible');
    }
    setMessage(hasErrors, message){
        this.clear();
        if(hasErrors){
            DOMHelper.addClass(this.containerEl,'visible');
            DOMHelper.appendNode(this.containerEl, message);
        }
    }
}
const DEFAULT_CONFIG={
}