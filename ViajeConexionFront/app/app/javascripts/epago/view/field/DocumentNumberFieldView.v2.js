import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class DocumentNumberFieldView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('DocumentNumberFieldView constructor requires a paymentForm in config parameter');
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
            throw Error('DocumentNumberFieldView input is not present');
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
            throw Error('DocumentNumberFieldView container is not present');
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
        var format = 'xxxxxxxx';
        var currentValue = input.value;
        var newValue = this.formatDocumentNumber(currentValue, format);
        if (newValue != currentValue) {
            var currentSelectionStart = input.selectionStart,
                newLength = newValue.length,
                newStartValue = currentValue.substring(0, currentSelectionStart).replace(new RegExp(' ', 'g'), '');
            var spacesCount = 0;
            for (var i = 0; i < newLength; i++) {
                var currentChar = newValue.charAt(i);
                if ((i - spacesCount) >= newStartValue.length) {
                    break;
                }
                if (currentChar == ' ') {
                    spacesCount++;
                }
            }
            var newSelectionStart = newStartValue.length + spacesCount;
            input.value = newValue;
            setTimeout(function () {
                input.setSelectionRange(newSelectionStart, newSelectionStart);
            }, 1)
        }
    }
    formatDocumentNumber(inputNumber, format) {
        var numAppendedChars = 0;
        var formattedNumber = '';
        var formatString = format;
        inputNumber = inputNumber.replace(new RegExp('[^0-9]', 'g'), '');
        for (var i = 0; i < inputNumber.length; i++) {
            var numFormatIndex = i + numAppendedChars;
            if (!formatString || numFormatIndex >= formatString.length) {
                return inputNumber;
            }
            if (formatString.charAt(numFormatIndex) !== 'x') {
                numAppendedChars++;
                formattedNumber += formatString.charAt(numFormatIndex) + inputNumber.charAt(i);
            } else {
                formattedNumber += inputNumber.charAt(i);
            }
        }
        return formattedNumber;
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.input.value;
            if(StringValidator.isEmpty(value)){
                throw Error('FORM.INPUTS.VALIDATOR.DOCUMENTNUMBER-EMPTY');
            }
            this.validateDocumentNumber(value);
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    validateDocumentNumber(value){
        var isValid = true,
            documentNumber = value,
            symbol = this.documentType == 'DNI' ? '=' : (this.documentType == 'CE' ? 'lte' : '='),
            maxLength = this.documentType == 'DNI' ? 8 : (this.documentType == 'CE' ? 12 : 8),
            regNumber = /^\d+$/;
        isValid = documentNumber && !StringValidator.isEmpty(documentNumber) && this.validateLength(documentNumber, symbol, maxLength) && this.validateFormat(documentNumber, regNumber) && isValid;
        if (!isValid) {
            throw Error('FORM.INPUTS.VALIDATOR.DOCUMENTNUMBER-INVALID');
        }
    }
    validateLength(value, symbol, maxLength) {
        switch (symbol) {
            case '=':
                return value.length == maxLength;
            case 'lte':
                return value.length <= maxLength;
            default:
                return false;
        }
    }
    validateFormat(value, regNumber) {
        if (regNumber.test(value)) {
            return true;
        }
        return false;
    }
    handleValidator(message){
        DOMHelper.addClass(this.container,'invalid-field');
    }
    getRawValue(){
        var me=this,
            input=me.input,
            value=input.value,
            rawValue=value;
        return rawValue;
    }
    getErrorDisplayer(){
        var me=this,
            errorDisplayer=me.errorDisplayer
        return errorDisplayer;
    }
    setDocumentType(documentType){
        this.documentType = documentType;
        this.input.maxLength = documentType == 'DNI' ? 8 : (documentType == 'CE' ? 12 : 8);
        // this.input.placeholder = documentType == 'DNI' ? '12345678' : (documentType == 'CE' ? '123456789012' : '12345678');
    }
}
const DEFAULT_CONFIG={
    selectors:{
        input: '[epago-identifier=document-number]',
        container: '[epago-container=field-document-number]',
        errorDisplayer: '[epago-identifier=error-displayer-field-documentnumber]'
    }
}