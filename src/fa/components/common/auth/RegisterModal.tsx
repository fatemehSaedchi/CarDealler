import {useForm} from "react-hook-form";
import {Input, Modal} from "@/fa/components";
import {useMutation} from "@tanstack/react-query";
import {registerApiCall} from "@/fa/api/Auth";
import {useUser} from "@/store/AuthContext";
import {useModal} from "@/store/ModalContext";
import {toast} from "react-toastify";
import Link from "next/link";

interface FormData {
    email: string,
    username: string,
    password: string
}

export function RegisterModal() {
    const {register, handleSubmit, formState: {errors}} = useForm<FormData>({
        defaultValues: {
            email: '',
            username: '',
            password: ''
        },
        mode: "onTouched"
    })
    const mutate = useMutation({mutationFn: registerApiCall})
    const {closeModal} = useModal()
    const {onLogin} = useUser()
    const submitHandler = (data: FormData) => {
        mutate.mutate(data,{
            onSuccess: (response)=>{
                onLogin(response.jwt, response.user)
                closeModal()
                toast.success("ثبت‌نام با موفقیت انجام شد.")
            }
        })
    }

    return (
        <Modal title={"ثبت‌نام"}>
            <form onSubmit={handleSubmit(submitHandler)} className={'p-12 rounded-2xl bg-white text-sm lg:text-base flex flex-col gap-3'}>
                <Input register={register('email', {required: true})} type={'email'} label={"ایمیل"}
                       errors={errors} {...{placeholder: "ایمیل خود را وارد کنید"}}/>
                <Input register={register('username', {required: true})} type={'text'} label={"نام کاربری"}
                       errors={errors} {...{placeholder: "نام کاربری را وارد کنید"}}/>
                <Input register={register('password', {
                    required: "رمز عبور را وارد کنید.",
                    minLength: {value: 8, message: "رمز عبور باید حداقل ۸ نویسه باشد"}
                })} type={'password'} label={"رمز عبور"} errors={errors} {...{placeholder: "رمز عبور را وارد کنید"}}/>
                <div className="flex flex-row gap-3">
                    <input type="checkbox" name="termsCheck" id="termsCheck" className={'cursor-pointer'}/>
                    <label htmlFor="termsCheck" className="text-secondary-100">تأیید <Link href={'#'} className="text-primary-100 font-bold">شرایط و قوانین</Link></label>
                </div>
                <button className="w-full text-center bg-primary-100 p-4 rounded-2xl text-white text-lg font-bold" type="submit">ثبت‌نام</button>
            </form>
        </Modal>
    );
}