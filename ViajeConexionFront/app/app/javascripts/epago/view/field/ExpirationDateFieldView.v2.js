import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class ExpirationDateFieldView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('ExpirationDateFieldView constructor requires a paymentForm in config parameter');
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
            element.addEventListener('keyup',function(){
                me.onKeyPress(element);
            })
            this.input=element;
        }else{
            throw Error('ExpirationDateFieldView input is not present');
        }
        
    }

    initContainer(){
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if(element){
            this.container=element;
        }else{
            throw Error('ExpirationDateFieldView container is not present');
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
        this.formatInputValue(input);
        this.onChangeValue(input, input.value);
        // Limpiar borde de error al escribir
        if (input.value.length > 0 && this.container) {
            DOMHelper.removeClass(this.container, 'invalid-field');
        }
    }
    onChangeValue(input, newValue){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            change=listeners.change?listeners.change:ObjectHelper.emptyFunction;
        change(input, newValue);
    }
    formatInputValue(input){
        var value=input.value;
        value = value.replace(new RegExp('[^0-9]', 'g'), '');
        var finalValue = value.replace(new RegExp('/', 'g'), '');
        if (finalValue.length > 2) {
            finalValue = finalValue.substring(0, 2) + '/' + finalValue.substring(2, 4);
        }
        input.value=finalValue;
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.input.value;
            if(StringValidator.isEmpty(value)){
                throw Error('FORM.INPUTS.VALIDATOR.EXPIRATIONDATE-EMPTY');
            }
            this.validateExpirationDate(value);
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    validateExpirationDate(value){
        var expiryDateValue = value.replace(new RegExp('/', 'g'), '');
        var regNumber = /^\d+$/;
        if (expiryDateValue.length == 4 && regNumber.test(expiryDateValue)) {
            var selectedMonth = expiryDateValue.substring(0, 2),
                selectedYear = '20' + expiryDateValue.substring(2, 4),
                currentDate = new Date(), 
                currentMonth = currentDate.getMonth() + 1, 
                currenrYear = currentDate.getFullYear(), 
                currentMaxNumber = currenrYear * 100 + currentMonth * 1, 
                selectedNumber = selectedYear * 100 + selectedMonth * 1;
                
            if ((selectedMonth * 1) < 1 || (selectedMonth * 1) > 12) {
                throw Error('FORM.INPUTS.VALIDATOR.EXPIRATIONDATE-INVALIDMONTH');
            } else {
                if (selectedNumber < currentMaxNumber) {
                    throw Error('FORM.INPUTS.VALIDATOR.EXPIRATIONDATE-MINORTODAY');
                }
            }
        } else {
            throw Error('FORM.INPUTS.VALIDATOR.EXPIRATIONDATE-INVALIDFORMAT');
        }
    }
    handleValidator(message){
        DOMHelper.addClass(this.container,'invalid-field');
    }
    getRawValue(){
        var me=this,
            input=me.input,
            value=input.value,
            rawValue=value.replace('/','');
        return rawValue;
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
        input: '[epago-identifier=expiration-date]',
        container: '[epago-container=field-expiration-date]',
        errorDisplayer: '[epago-identifier=error-displayer-field-expirationdate]'
    }
}