import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import CardValidator from "../../validator/CardValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class SecurityCodeFieldSavedCardView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('SecurityCodeFieldSavedCardView constructor requires a paymentForm in config parameter');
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
            throw Error('SecurityCodeFieldSavedCardView input is not present');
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
            throw Error('SecurityCodeFieldSavedCardView container is not present');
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
        // var finalValue = value.replace(new RegExp('/', 'g'), '');
        // if (finalValue.length > 2) {
        //     finalValue = finalValue.substring(0, 2) + '/' + finalValue.substring(2, 4);
        // }
        // input.value=finalValue;
        input.value = value;
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.input.value;
            if(StringValidator.isEmpty(value)){
                throw Error('FORM.INPUTS.VALIDATOR.SECURITYCODE-EMPTY');
            }
            this.validateSecurityCode(value);
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    validateSecurityCode(value){
        var me=this,
            paymentForm=me.paymentForm,
            isAmex=false;
        if(paymentForm.selectedBrands&&paymentForm.selectedBrands.length===1){
            if(paymentForm.selectedBrands[0]==='AMEX'){
                isAmex=true;
            }
        }
        const secutityCodeLength=+`${value.trim().length}`;
        if(isAmex){
            if(![4,3].includes(secutityCodeLength)){
                throw Error('FORM.INPUTS.VALIDATOR.SECURITYCODE-LENGTH-AMEX');
            }
        }else{
            if(value.trim().length!=3){
                throw Error('FORM.INPUTS.VALIDATOR.SECURITYCODE-LENGTH');
            }
        }
       
    }
    resolveMaxLen(brandCodes){
        var me=this,
            input=me.input;
        if(brandCodes){
            var dataBrands=CardValidator.getCardTypes(brandCodes);;
            
            var selectedMaxLen=0;
            if(dataBrands){
                for(var i=0;i<dataBrands.length;i++){
                    var dataBrandItem=dataBrands[i];
                    if(dataBrandItem.security_max_length && selectedMaxLen<dataBrandItem.security_max_length){
                        selectedMaxLen=dataBrandItem.security_max_length;
                    }
                }
            }
            
            if(selectedMaxLen>0){
                input.maxLength=selectedMaxLen
            }else{
                input.maxLength=3;
            }
        }else{
            input.maxLength=3;
        }
     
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
}
const DEFAULT_CONFIG={
    selectors:{
        input: '[epago-identifier=security-code-savedcard]',
        container: '[epago-container=field-security-code-savedcard]',
        errorDisplayer: '[epago-identifier=error-displayer-field-securitycode-savedcard]'
    }
}