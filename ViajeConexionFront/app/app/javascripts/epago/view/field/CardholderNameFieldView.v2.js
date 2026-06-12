import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class CardholderNameFieldView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('CardholderNameFieldView constructor requires a paymentForm in config parameter');
        }
        this.initInput();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.input);
    }

    initInput(){
        var me=this,
            element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.input
        );
        if(element){
            element.addEventListener('input',function(){
                var filtered = StringValidator.sanitizeCardholderName(element.value);
                if (element.value !== filtered) {
                    element.value = filtered;
                }
                me.onKeyPress(element);
            });
            this.input=element;
        }else{
            throw Error('CardholderNameFieldView input is not present');
        }        
    }

    setValue(value) {
        var newValue='';
        if(value && value.length > 0){
            newValue = StringValidator.sanitizeCardholderName(value);
        }
        this.input.value = newValue;
    }
    setReadonly() {
        this.input.readOnly = true;
    }

    initContainer(){
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if(element){
            
            this.container=element;
        }else{
            throw Error('CardholderNameFieldView container is not present');
        }
    }
    initErrorDisplayer(){
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onKeyPress(input){
        var value=input.value;
        this.onChangeValue(input, input.value);
    }
    onChangeValue(input, newValue){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            change=listeners.change?listeners.change:ObjectHelper.emptyFunction;
        change(input, newValue);
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.input.value;
            if(StringValidator.isEmpty(value)){
                throw Error('FORM.INPUTS.VALIDATOR.CARDHOLDERNAME-EMPTY');
            }
            if(!StringValidator.isCardholderNameLettersOnly(value)){
                throw Error('FORM.INPUTS.VALIDATOR.CARDHOLDERNAME-INVALID-CHARS');
            }
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    handleValidator(message){
        DOMHelper.addClass(this.container,'invalid-field');
    }
    getRawValue(){
        var me=this,
            input=me.input,
            value=input.value;
        return value;
    }
    getErrorDisplayer(){
        var me=this,
            errorDisplayer=me.errorDisplayer
        return errorDisplayer;
    }
    clear() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        this.errorDisplayer.clear()
    }
}
const DEFAULT_CONFIG={
    selectors:{
        input: '[epago-identifier=cardholder-name]',
        container: '[epago-container=field-cardholder-name]',
        errorDisplayer: '[epago-identifier=error-displayer-field-cardholdername]'
    }
}